import {
  Check,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  FilePlus2,
  Fingerprint,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  UserRoundCog,
  WalletCards,
  X,
} from 'lucide-react'
import { BrowserProvider, Contract, JsonRpcProvider, Wallet, ZeroAddress, isAddress, keccak256, toUtf8Bytes } from 'ethers'
import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { mzansiProofAbi } from './contract'
import evidenceSeal from './assets/evidence-seal.svg'
import './App.css'

type ClaimStatus = 'Pending' | 'Verified' | 'Rejected'
type WorkspaceTab = 'registry' | 'submit' | 'verifiers'

type SkillClaim = {
  id: bigint
  claimant: string
  skill: string
  description: string
  evidenceURI: string
  evidenceHash: string
  status: number
  verifier: string
  submittedAt: bigint
  reviewedAt: bigint
}

type DisplayClaim = Omit<SkillClaim, 'status'> & { status: ClaimStatus }

type EthereumProvider = {
  request: (request: { method: string; params?: unknown[] }) => Promise<unknown>
  on: (event: string, listener: () => void) => void
  removeListener: (event: string, listener: () => void) => void
}

declare global {
  interface Window {
    ethereum?: EthereumProvider
  }
}

const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS?.trim() ?? ''
const readRpcUrl = import.meta.env.VITE_SEPOLIA_RPC_URL?.trim() ?? ''
const demoMode = import.meta.env.VITE_DEMO_MODE === 'true'
const demoAccounts = [
  { label: 'Owner', key: import.meta.env.VITE_DEMO_OWNER_KEY?.trim() ?? '' },
  { label: 'Claimant', key: import.meta.env.VITE_DEMO_CLAIMANT_KEY?.trim() ?? '' },
]
const statusLabels: ClaimStatus[] = ['Pending', 'Verified', 'Rejected']

function App() {
  const [account, setAccount] = useState('')
  const [chainId, setChainId] = useState<bigint | null>(null)
  const [claims, setClaims] = useState<DisplayClaim[]>([])
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('registry')
  const [expandedClaimId, setExpandedClaimId] = useState<string | null>(null)
  const [isVerifier, setIsVerifier] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [isLoadingClaims, setIsLoadingClaims] = useState(false)
  const [pendingAction, setPendingAction] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [lastTransaction, setLastTransaction] = useState<{ label: string; hash: string; blockNumber: number | null } | null>(null)
  const [demoPrivateKey, setDemoPrivateKey] = useState('')

  const isConfigured = isAddress(contractAddress)
  const hasWallet = Boolean(window.ethereum)
  const isDemoAccount = Boolean(demoPrivateKey)

  const getProvider = useCallback(() => {
    if (!window.ethereum) throw new Error('MetaMask was not detected. Install the extension to continue.')
    return new BrowserProvider(window.ethereum)
  }, [])

  const getReadProvider = useCallback((useWallet = false) => {
    if (demoMode && readRpcUrl) return new JsonRpcProvider(readRpcUrl)
    if (useWallet && window.ethereum) return new BrowserProvider(window.ethereum)
    if (readRpcUrl) return new JsonRpcProvider(readRpcUrl)
    if (window.ethereum) return new BrowserProvider(window.ethereum)
    throw new Error('No wallet or read-only Sepolia RPC is configured.')
  }, [])

  const loadRegistry = useCallback(async (connectedAccount?: string) => {
    if (!isConfigured) {
      setClaims([])
      return
    }

    setIsLoadingClaims(true)
    try {
      const provider = getReadProvider(Boolean(connectedAccount))
      const network = await provider.getNetwork()
      const registry = new Contract(contractAddress, mzansiProofAbi, provider)
      const nextClaimId = await registry.nextClaimId()
      const claimRequests = Array.from({ length: Number(nextClaimId - 1n) }, (_, index) =>
        registry.getClaim(index + 1),
      )
      const loadedClaims = (await Promise.all(claimRequests)).map((claim) => normalizeClaim(claim))
      setClaims(loadedClaims.reverse())
      setChainId(network.chainId)

      if (connectedAccount) {
        const [owner, verifierApproved] = await Promise.all([
          registry.owner(),
          registry.approvedVerifiers(connectedAccount),
        ])
        setIsOwner(owner.toLowerCase() === connectedAccount.toLowerCase())
        setIsVerifier(Boolean(verifierApproved))
      } else {
        setIsOwner(false)
        setIsVerifier(false)
      }
    } catch (loadError) {
      setError(describeError(loadError))
    } finally {
      setIsLoadingClaims(false)
    }
  }, [getReadProvider, isConfigured])

  const connectWallet = useCallback(async (requestAccounts = true) => {
    setError('')
    setNotice('')
    if (!window.ethereum) {
      setError('No wallet extension was detected. Open this app in Chrome or Edge with Rabby or MetaMask installed, then click Connect wallet again.')
      return
    }
    try {
      const provider = getProvider()
      const method = requestAccounts ? 'eth_requestAccounts' : 'eth_accounts'
      const accounts = (await window.ethereum?.request({ method })) as string[]
      const activeAccount = accounts?.[0] ?? ''
      setAccount(activeAccount)
      const network = await provider.getNetwork()
      setChainId(network.chainId)
      await loadRegistry(activeAccount)
    } catch (connectError) {
      setError(describeError(connectError))
    }
  }, [getProvider, loadRegistry])

  const switchDemoAccount = useCallback(async (privateKey: string, label: string) => {
    if (!demoMode || !readRpcUrl || !privateKey) return
    try {
      const wallet = new Wallet(privateKey, new JsonRpcProvider(readRpcUrl))
      setDemoPrivateKey(privateKey)
      setAccount(wallet.address)
      setNotice(`Local demo switched to ${label}.`)
      setError('')
      await loadRegistry(wallet.address)
    } catch (switchError) {
      setError(describeError(switchError))
    }
  }, [loadRegistry])

  useEffect(() => {
    if (!window.ethereum) return undefined
    const refresh = () => void connectWallet(false)
    window.ethereum.on('accountsChanged', refresh)
    window.ethereum.on('chainChanged', refresh)
    void connectWallet(false)
    return () => {
      window.ethereum?.removeListener('accountsChanged', refresh)
      window.ethereum?.removeListener('chainChanged', refresh)
    }
  }, [connectWallet])

  useEffect(() => {
    if (readRpcUrl) void loadRegistry()
  }, [loadRegistry])

  useEffect(() => {
    if (!isOwner && activeTab === 'verifiers') setActiveTab('registry')
  }, [activeTab, isOwner])

  const sendTransaction = async (
    label: string,
    action: (registry: Contract) => Promise<{ hash: string; wait: () => Promise<unknown> }>,
  ) => {
    if (!account) {
      setError('Connect MetaMask before sending a transaction.')
      return false
    }
    if (!isConfigured) {
      setError('Set VITE_CONTRACT_ADDRESS before sending a transaction.')
      return false
    }

    setPendingAction(label)
    setError('')
    setNotice('')
    setLastTransaction(null)
    try {
      const signer = isDemoAccount
        ? new Wallet(demoPrivateKey, new JsonRpcProvider(readRpcUrl))
        : await getProvider().getSigner()
      const registry = new Contract(contractAddress, mzansiProofAbi, signer)
      const transaction = await action(registry)
      const receipt = await transaction.wait() as { blockNumber?: number | null }
      setLastTransaction({ label, hash: transaction.hash, blockNumber: receipt.blockNumber ?? null })
      setNotice(`${label} confirmed on-chain.`)
      await loadRegistry(account)
      return true
    } catch (transactionError) {
      setError(describeError(transactionError))
      return false
    } finally {
      setPendingAction('')
    }
  }

  const handleSubmitClaim = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const skill = String(formData.get('skill') ?? '').trim()
    const description = String(formData.get('description') ?? '').trim()
    const evidenceURI = String(formData.get('evidenceURI') ?? '').trim()

    if (!skill || !description || !evidenceURI) {
      setError('Enter a skill, description, and public evidence URL.')
      return
    }
    try {
      new URL(evidenceURI)
    } catch {
      setError('Evidence must be a complete public URL, such as a GitHub or portfolio link.')
      return
    }

    const evidenceHash = keccak256(toUtf8Bytes(evidenceURI))
    const submitted = await sendTransaction('Skill claim submission', (registry) =>
      registry.submitClaim(skill, description, evidenceURI, evidenceHash),
    )
    if (submitted) {
      form.reset()
      setActiveTab('registry')
    }
  }

  const handleVerifierUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const verifier = String(formData.get('verifier') ?? '').trim()
    const approved = formData.get('approved') === 'true'

    if (!isAddress(verifier)) {
      setError('Enter a valid verifier wallet address.')
      return
    }
    const updated = await sendTransaction(approved ? 'Verifier approval' : 'Verifier removal', (registry) =>
      registry.setVerifier(verifier, approved),
    )
    if (updated) form.reset()
  }

  const networkLabel = useMemo(() => {
    if (chainId === null) return 'Not connected'
    if (chainId === 11155111n) return 'Ethereum Sepolia'
    if (chainId === 31337n) return 'Local Anvil'
    return `Chain ${chainId.toString()}`
  }, [chainId])

  const reviewClaim = (claim: DisplayClaim, decision: 'Verify' | 'Reject') => {
    void sendTransaction(`${decision} claim`, (registry) =>
      decision === 'Verify' ? registry.verifyClaim(claim.id) : registry.rejectClaim(claim.id),
    )
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="MzansiProof home">
          <span className="brand-mark" aria-hidden="true"><Fingerprint size={24} /></span>
          <span>Mzansi<span>Proof</span></span>
        </a>
        <p className="brand-line">Community-verified skills. On-chain. For Mzansi.</p>
        <div className="topbar-actions">
          <div className="network-chip"><span className={chainId ? 'live-dot' : 'live-dot offline'} /> <span>{networkLabel}</span></div>
          {demoMode && demoAccounts.some((entry) => entry.key) && <div className="demo-switcher" aria-label="Local demo account switcher"><span>Demo account</span>{demoAccounts.filter((entry) => entry.key).map((entry) => <button key={entry.label} type="button" className={isDemoAccount && demoPrivateKey === entry.key ? 'active' : ''} onClick={() => void switchDemoAccount(entry.key, entry.label)}>{entry.label}</button>)}</div>}
          <button className="wallet-button" type="button" onClick={() => void connectWallet()}>
            <WalletCards size={18} />
            {account ? shortenAddress(account) : hasWallet ? 'Connect wallet' : 'Install wallet'}
          </button>
        </div>
      </header>

      <section className="hero" id="top" aria-labelledby="purpose-heading">
        <div className="hero-copy">
          <h1 id="purpose-heading">Practical skills.<br />Public proof.</h1>
          <p>Submit evidence of real work. An approved verifier records a decision that anyone can inspect on-chain.</p>
          <div className="hero-actions">
            <button type="button" onClick={() => setActiveTab('submit')}><FilePlus2 size={18} /> Submit a claim</button>
            <button className="secondary-button" type="button" onClick={() => setActiveTab('registry')}>Inspect registry</button>
          </div>
          <div className="trust-docket"><ShieldCheck size={20} /><p><strong>Trust stays human.</strong><span>Records stay public and inspectable.</span></p></div>
        </div>
        <div className="seal-stage"><div className="seal-visual"><img src={evidenceSeal} alt="MzansiProof evidence protocol seal" /><div className="seal-caption"><strong>MzansiProof protocol seal</strong><span>Version 01</span></div></div><p>Evidence fingerprint + verifier decision + on-chain timestamp</p></div>
        <div className="custody" aria-label="Every claim follows three steps">
          <h2>Chain of custody</h2>
          <ol>
            <li><span><FileCheck2 size={20} /></span><div><strong>Submitted</strong><p>Wallet records the claim and evidence link.</p></div></li>
            <li><span><Fingerprint size={20} /></span><div><strong>Fingerprint sealed</strong><p>A tamper-evident hash is written on-chain.</p></div></li>
            <li><span><ClipboardCheck size={20} /></span><div><strong>Human reviewed</strong><p>An approved verifier records the verdict.</p></div></li>
          </ol>
        </div>
      </section>

      <div className="status-rail" aria-label="Connected contract status">
        <div><span>Wallet</span><strong className={account ? 'data-value' : ''}>{account ? shortenAddress(account) : 'Not connected'}</strong></div>
        <div><span>Network</span><strong>{networkLabel}</strong></div>
        <div><span>Contract</span><strong className={isConfigured ? 'data-value' : ''}>{isConfigured ? shortenAddress(contractAddress) : 'Not configured'}</strong></div>
        <div><span>Access</span><strong>{isOwner ? 'Contract owner' : isVerifier ? 'Approved verifier' : 'Public viewer'}</strong></div>
      </div>

      <div className="message-stack" aria-live="polite">
        {!isConfigured && <aside className="message warning"><CircleAlert size={19} /><span>Contract not configured. Set <code>VITE_CONTRACT_ADDRESS</code> in <code>frontend/.env</code>.</span></aside>}
        {error && <aside className="message error" role="alert"><X size={19} /><span>{error}</span></aside>}
        {notice && <aside className="message success"><Check size={19} /><span>{notice}</span></aside>}
        {lastTransaction && <aside className="message success"><Check size={19} /><span>{lastTransaction.label}: <code>{lastTransaction.hash}</code>{lastTransaction.blockNumber !== null && <> · Block {lastTransaction.blockNumber}</>}</span></aside>}
      </div>

      <section className="operating-bench" aria-label="MzansiProof workspace">
        <nav className="tabs" aria-label="Workspace sections">
          <button className={activeTab === 'registry' ? 'active' : ''} onClick={() => setActiveTab('registry')} type="button"><FileCheck2 size={18} /> Public registry <span>{claims.length}</span></button>
          <button className={activeTab === 'submit' ? 'active' : ''} onClick={() => setActiveTab('submit')} type="button"><FilePlus2 size={18} /> Submit claim</button>
          {isOwner && <button className={activeTab === 'verifiers' ? 'active' : ''} onClick={() => setActiveTab('verifiers')} type="button"><UserRoundCog size={18} /> Verifier setup <span>Owner</span></button>}
        </nav>

        {activeTab === 'registry' && (
          <RegistryPanel
            account={account}
            claims={claims}
            expandedClaimId={expandedClaimId}
            isConfigured={isConfigured}
            isLoading={isLoadingClaims}
            isVerifier={isVerifier}
            pendingAction={pendingAction}
            onExpand={setExpandedClaimId}
            onRefresh={() => void loadRegistry(account)}
            onReview={reviewClaim}
            onSubmit={() => setActiveTab('submit')}
          />
        )}
        {activeTab === 'submit' && (
          <SubmissionPanel account={account} hasWallet={hasWallet} isConfigured={isConfigured} pendingAction={pendingAction} onConnect={() => void connectWallet()} onSubmit={handleSubmitClaim} />
        )}
        {activeTab === 'verifiers' && (
          <VerifierPanel account={account} claims={claims} isOwner={isOwner} isVerifier={isVerifier} pendingAction={pendingAction} onReview={reviewClaim} onSubmit={handleVerifierUpdate} />
        )}
      </section>

      <footer><p>MzansiProof records public attestations, not private identity documents.</p><p>Built for Ethereum Sepolia and local Anvil.</p></footer>
    </main>
  )
}

function normalizeClaim(rawClaim: unknown): DisplayClaim {
  const claim = rawClaim as Partial<SkillClaim> & { [index: number]: unknown }
  function get<T>(named: T | undefined, index: number, fallback: T): T {
    return named ?? (claim[index] as T | undefined) ?? fallback
  }
  const statusIndex = Number(get(claim.status, 6, 0))
  return {
    id: get(claim.id, 0, 0n),
    claimant: get(claim.claimant, 1, ''),
    skill: get(claim.skill, 2, 'Untitled claim'),
    description: get(claim.description, 3, ''),
    evidenceURI: get(claim.evidenceURI, 4, ''),
    evidenceHash: get(claim.evidenceHash, 5, ''),
    status: statusLabels[statusIndex] ?? 'Pending',
    verifier: get(claim.verifier, 7, ''),
    submittedAt: get(claim.submittedAt, 8, 0n),
    reviewedAt: get(claim.reviewedAt, 9, 0n),
  }
}

function RegistryPanel({ account, claims, expandedClaimId, isConfigured, isLoading, isVerifier, pendingAction, onExpand, onRefresh, onReview, onSubmit }: {
  account: string
  claims: DisplayClaim[]
  expandedClaimId: string | null
  isConfigured: boolean
  isLoading: boolean
  isVerifier: boolean
  pendingAction: string
  onExpand: (id: string | null) => void
  onRefresh: () => void
  onReview: (claim: DisplayClaim, decision: 'Verify' | 'Reject') => void
  onSubmit: () => void
}) {
  return <div className="bench-panel registry-panel">
    <div className="panel-heading">
      <div><h2>Public claim registry</h2><p>Every record below is read directly from the connected contract.</p></div>
      <button className="secondary-button" type="button" onClick={onRefresh} disabled={isLoading || !isConfigured}><RefreshCw size={17} className={isLoading ? 'spin' : ''} />{isLoading ? 'Reading chain…' : 'Refresh records'}</button>
    </div>
    {isLoading ? <div className="empty-state"><RefreshCw className="spin" /><strong>Reading contract records</strong><p>Fetching claims from the connected network.</p></div> : claims.length === 0 ? (
      <div className="empty-state"><FilePlus2 /><strong>No claims recorded yet</strong><p>Start the registry by submitting public evidence of a practical skill.</p><button type="button" onClick={onSubmit}>Submit the first claim</button></div>
    ) : (
      <div className="claim-ledger">
        <div className="ledger-head" aria-hidden="true"><span>Claim</span><span>Skill</span><span>Claimant</span><span>Submitted</span><span>Status</span><span>Verifier</span><span /></div>
        {claims.map((claim) => {
          const claimId = claim.id.toString()
          const expanded = expandedClaimId === claimId
          const isOwnClaim = Boolean(account) && account.toLowerCase() === claim.claimant.toLowerCase()
          const canReview = isVerifier && !isOwnClaim
          const showQuickReview = canReview && claim.status === 'Pending'
          return <article className={`claim-row ${expanded ? 'expanded' : ''}`} key={claimId}>
            <div className="claim-summary">
              <button className="claim-toggle" type="button" onClick={() => onExpand(expanded ? null : claimId)} aria-expanded={expanded}>
                <span className="serial">MP-{claimId.padStart(4, '0')}</span><strong>{claim.skill}</strong><span className="data-text">{shortenAddress(claim.claimant)}</span><span>{formatTimestamp(claim.submittedAt)}</span><StatusMark status={claim.status} /><span className="data-text">{claim.verifier && claim.verifier !== ZeroAddress ? shortenAddress(claim.verifier) : 'Not reviewed'}</span>{expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {showQuickReview && <div className="claim-inline-actions"><a href={claim.evidenceURI} target="_blank" rel="noreferrer">Inspect evidence <ExternalLink size={14} /></a><button type="button" onClick={() => onReview(claim, 'Verify')} disabled={Boolean(pendingAction)}><ShieldCheck size={16} /> Approve</button><button className="reject-button" type="button" onClick={() => onReview(claim, 'Reject')} disabled={Boolean(pendingAction)}><X size={16} /> Reject</button></div>}
              {isOwnClaim && claim.status === 'Pending' && <span className="own-claim-note">Your claim · another verifier must review it</span>}
            </div>
            {expanded && <ClaimDetails claim={claim} canReview={canReview} pendingAction={pendingAction} onReview={onReview} />}
          </article>
        })}
      </div>
    )}
  </div>
}

function ClaimDetails({ claim, canReview, pendingAction, onReview }: { claim: DisplayClaim; canReview: boolean; pendingAction: string; onReview: (claim: DisplayClaim, decision: 'Verify' | 'Reject') => void }) {
  const reviewed = claim.status !== 'Pending'
  const [evidenceInspected, setEvidenceInspected] = useState(false)
  return <div className="claim-details">
    <div className="detail-block"><h3>Claim details</h3><dl><div><dt>Skill</dt><dd>{claim.skill}</dd></div><div><dt>Description</dt><dd>{claim.description}</dd></div><div><dt>Claim ID</dt><dd>MP-{claim.id.toString().padStart(4, '0')}</dd></div></dl></div>
    <div className="detail-block"><h3>Evidence seal</h3><dl><div><dt>Claimant</dt><dd className="data-text">{claim.claimant}</dd></div><div><dt>Evidence hash</dt><dd className="data-text">{claim.evidenceHash}</dd></div><div><dt>Submitted</dt><dd>{formatTimestamp(claim.submittedAt)}</dd></div></dl><a href={claim.evidenceURI} target="_blank" rel="noreferrer">Open public evidence <ExternalLink size={15} /></a>{canReview && !reviewed && <label className="evidence-check"><input type="checkbox" checked={evidenceInspected} onChange={(event) => setEvidenceInspected(event.target.checked)} /> I inspected the public evidence before recording a decision.</label>}</div>
    <div className="detail-block"><h3>Review record</h3>{reviewed ? <dl><div><dt>Decision</dt><dd><StatusMark status={claim.status} /></dd></div><div><dt>Verifier</dt><dd className="data-text">{claim.verifier}</dd></div><div><dt>Reviewed</dt><dd>{formatTimestamp(claim.reviewedAt)}</dd></div></dl> : <p className="pending-copy">This claim is sealed and awaiting an approved verifier. No verifier is recorded yet.</p>}{canReview && !reviewed && <div className="review-actions"><button type="button" onClick={() => onReview(claim, 'Verify')} disabled={Boolean(pendingAction) || !evidenceInspected}><ShieldCheck size={17} />{pendingAction === 'Verify claim' ? 'Confirming…' : 'Verify claim'}</button><button className="reject-button" type="button" onClick={() => onReview(claim, 'Reject')} disabled={Boolean(pendingAction) || !evidenceInspected}><X size={17} />{pendingAction === 'Reject claim' ? 'Confirming…' : 'Reject claim'}</button></div>}</div>
  </div>
}

function SubmissionPanel({ account, hasWallet, isConfigured, pendingAction, onConnect, onSubmit }: { account: string; hasWallet: boolean; isConfigured: boolean; pendingAction: string; onConnect: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="bench-panel form-layout"><div className="form-intro"><h2>Submit practical experience</h2><p>Your wallet becomes the claimant identity. The evidence URL and its generated hash become part of a permanent public record.</p><div className="privacy-note"><LockKeyhole size={20} /><div><strong>Only link evidence that is safe to make public</strong><p>Use a public portfolio, GitHub repository, video, or document created for sharing. Do not submit identity numbers, addresses, phone numbers, private certificates, client information, passwords, or confidential work.</p></div></div></div><form className="docket-form" onSubmit={(event) => void onSubmit(event)}><label>Skill name<input name="skill" maxLength={120} placeholder="Solar panel installation" required /></label><label>Work completed<textarea name="description" maxLength={500} placeholder="Installed a small residential solar system" rows={5} required /></label><label>Public evidence URL<input name="evidenceURI" type="url" placeholder="https://github.com/your-work" required /></label><div className="hash-preview"><Fingerprint size={20} /><div><strong>Evidence fingerprint</strong><p>The app generates a keccak256 hash from this URL before the transaction is sent.</p></div></div><button className="submit-record" type="submit" disabled={Boolean(pendingAction) || !account || !isConfigured}><FileCheck2 size={18} />{pendingAction === 'Skill claim submission' ? 'Confirm transaction in MetaMask…' : account ? 'Submit claim on-chain' : 'Connect wallet to submit'}</button>{!account && <div className="form-guidance"><strong>{hasWallet ? 'Wallet required before submitting' : 'MetaMask is not available here'}</strong><p>{hasWallet ? 'Connect your wallet above, then return here and submit the claim.' : 'Open this app in Chrome or Edge with MetaMask installed to sign the transaction.'}</p>{hasWallet && <button className="text-action" type="button" onClick={onConnect}>Connect wallet now</button>}</div>}</form></div>
}

function VerifierPanel({ account, claims, isOwner, isVerifier, pendingAction, onReview, onSubmit }: { account: string; claims: DisplayClaim[]; isOwner: boolean; isVerifier: boolean; pendingAction: string; onReview: (claim: DisplayClaim, decision: 'Verify' | 'Reject') => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const role = isOwner && isVerifier ? 'Contract owner + approved verifier' : isOwner ? 'Contract owner (not a verifier)' : isVerifier ? 'Approved verifier' : account ? 'Public viewer' : 'Wallet not connected'
  const pendingClaims = claims.filter((claim) => claim.status === 'Pending')
  const canReview = isVerifier && Boolean(account)
  return <div className="bench-panel form-layout"><div className="form-intro"><h2>Verifier workspace</h2><p>Review pending community claims here. Open the claimant’s evidence before recording a decision. A claimant can never review their own claim.</p><div className="access-stamp"><UserRoundCog size={28} /><div><span>Connected role</span><strong>{role}</strong></div></div></div><section className="review-inbox" aria-labelledby="pending-heading"><div className="section-heading"><h3 id="pending-heading">Pending claims</h3><span>{pendingClaims.length}</span></div>{pendingClaims.length === 0 ? <p className="pending-copy">No pending claims are waiting for review.</p> : pendingClaims.map((claim) => <PendingClaimCard key={claim.id.toString()} claim={claim} account={account} canReview={canReview} pendingAction={pendingAction} onReview={onReview} />)}</section>{isOwner ? <form className="docket-form" onSubmit={(event) => void onSubmit(event)}><h3>Verifier access administration</h3><label>Verifier wallet address<input name="verifier" placeholder="0x..." required /></label><label>Permission<select name="approved" defaultValue="true"><option value="true">Approve verifier</option><option value="false">Remove verifier</option></select></label><p className="form-guidance">Approving a wallet gives it authority to review any pending claim except its own.</p><button className="submit-record" type="submit" disabled={Boolean(pendingAction)}><ShieldCheck size={18} />{pendingAction.includes('Verifier') ? 'Confirm change in MetaMask…' : 'Update verifier access'}</button></form> : <div className="restricted"><LockKeyhole size={30} /><h3>Owner access required</h3><p>Only the contract owner can approve or remove verifier wallets.</p></div>}</div>
}

function PendingClaimCard({ claim, account, canReview, pendingAction, onReview }: { claim: DisplayClaim; account: string; canReview: boolean; pendingAction: string; onReview: (claim: DisplayClaim, decision: 'Verify' | 'Reject') => void }) {
  const isOwnClaim = account.toLowerCase() === claim.claimant.toLowerCase()
  const reviewAllowed = canReview && !isOwnClaim
  return <article className="pending-claim-card"><div><span className="serial">MP-{claim.id.toString().padStart(4, '0')}</span><h4>{claim.skill}</h4><p>{claim.description}</p></div><dl><div><dt>Claimant</dt><dd className="data-text">{claim.claimant}</dd></div><div><dt>Submitted</dt><dd>{formatTimestamp(claim.submittedAt)}</dd></div></dl><a href={claim.evidenceURI} target="_blank" rel="noreferrer">Inspect public evidence <ExternalLink size={15} /></a>{isOwnClaim && <p className="form-guidance">This is your own claim. You cannot review it.</p>}{!canReview && !isOwnClaim && <p className="form-guidance">An approved verifier wallet is required to review.</p>}{reviewAllowed && <div className="review-actions"><button type="button" onClick={() => onReview(claim, 'Verify')} disabled={Boolean(pendingAction)}><ShieldCheck size={17} />{pendingAction === 'Verify claim' ? 'Confirming…' : 'Verify claim'}</button><button className="reject-button" type="button" onClick={() => onReview(claim, 'Reject')} disabled={Boolean(pendingAction)}><X size={17} />{pendingAction === 'Reject claim' ? 'Confirming…' : 'Reject claim'}</button></div>}</article>
}

function StatusMark({ status }: { status: ClaimStatus }) {
  return <span className={`status-mark ${status.toLowerCase()}`}>{status === 'Verified' ? <Check size={14} /> : status === 'Rejected' ? <X size={14} /> : <span className="status-dot" />}{status}</span>
}

function describeError(error: unknown) {
  if (typeof error === 'object' && error && 'code' in error && error.code === 4001) return 'Transaction was cancelled in MetaMask. No change was written on-chain.'
  if (error instanceof Error) return error.message.replace(/^execution reverted: /, '')
  return 'The blockchain action could not be completed. Check the connected network and try again.'
}

function shortenAddress(value: string) { return `${value.slice(0, 6)}…${value.slice(-4)}` }
function formatTimestamp(value: bigint) { return new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(Number(value) * 1000)) }

export default App
