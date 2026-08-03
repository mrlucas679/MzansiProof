import { BrowserProvider, Contract, isAddress, keccak256, toUtf8Bytes } from 'ethers'
import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { mzansiProofAbi } from './contract'
import './App.css'

type ClaimStatus = 'Pending' | 'Verified' | 'Rejected'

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
const statusLabels: ClaimStatus[] = ['Pending', 'Verified', 'Rejected']

function App() {
  const [account, setAccount] = useState('')
  const [chainId, setChainId] = useState<bigint | null>(null)
  const [claims, setClaims] = useState<DisplayClaim[]>([])
  const [isVerifier, setIsVerifier] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [isLoadingClaims, setIsLoadingClaims] = useState(false)
  const [pendingAction, setPendingAction] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const isConfigured = isAddress(contractAddress)
  const hasWallet = Boolean(window.ethereum)

  const getProvider = useCallback(() => {
    if (!window.ethereum) {
      throw new Error('MetaMask was not detected. Install the extension to continue.')
    }
    return new BrowserProvider(window.ethereum)
  }, [])

  const loadRegistry = useCallback(async (connectedAccount?: string) => {
    if (!isConfigured) {
      setClaims([])
      return
    }

    setIsLoadingClaims(true)
    try {
      const provider = getProvider()
      const [network, registry] = await Promise.all([
        provider.getNetwork(),
        Promise.resolve(new Contract(contractAddress, mzansiProofAbi, provider)),
      ])
      const nextClaimId = await registry.nextClaimId()
      const claimRequests = Array.from({ length: Number(nextClaimId - 1n) }, (_, index) =>
        registry.getClaim(index + 1),
      )
      const loadedClaims = (await Promise.all(claimRequests)).map((claim: SkillClaim) => ({
        ...claim,
        status: statusLabels[Number(claim.status)],
      }))
      setClaims(loadedClaims.reverse())
      setChainId(network.chainId)

      if (connectedAccount) {
        const [owner, verifierApproved] = await Promise.all([
          registry.owner(),
          registry.approvedVerifiers(connectedAccount),
        ])
        setIsOwner(owner.toLowerCase() === connectedAccount.toLowerCase())
        setIsVerifier(Boolean(verifierApproved))
      }
    } catch (loadError) {
      setError(describeError(loadError))
    } finally {
      setIsLoadingClaims(false)
    }
  }, [getProvider, isConfigured])

  const connectWallet = useCallback(async (requestAccounts = true) => {
    setError('')
    setNotice('')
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

  useEffect(() => {
    if (!window.ethereum) {
      return undefined
    }

    const refresh = () => void connectWallet(false)
    window.ethereum.on('accountsChanged', refresh)
    window.ethereum.on('chainChanged', refresh)
    void connectWallet(false)

    return () => {
      window.ethereum?.removeListener('accountsChanged', refresh)
      window.ethereum?.removeListener('chainChanged', refresh)
    }
  }, [connectWallet])

  const sendTransaction = async (label: string, action: (registry: Contract) => Promise<{ wait: () => Promise<unknown> }>) => {
    if (!account) {
      setError('Connect MetaMask before sending a transaction.')
      return
    }
    if (!isConfigured) {
      setError('Set VITE_CONTRACT_ADDRESS before sending a transaction.')
      return
    }

    setPendingAction(label)
    setError('')
    setNotice('')
    try {
      const signer = await getProvider().getSigner()
      const registry = new Contract(contractAddress, mzansiProofAbi, signer)
      const transaction = await action(registry)
      await transaction.wait()
      setNotice(`${label} confirmed on-chain.`)
      await loadRegistry(account)
    } catch (transactionError) {
      setError(describeError(transactionError))
    } finally {
      setPendingAction('')
    }
  }

  const handleSubmitClaim = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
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
    await sendTransaction('Skill claim submission', (registry) =>
      registry.submitClaim(skill, description, evidenceURI, evidenceHash),
    )
    event.currentTarget.reset()
  }

  const handleVerifierUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const verifier = String(formData.get('verifier') ?? '').trim()
    const approved = formData.get('approved') === 'true'

    if (!isAddress(verifier)) {
      setError('Enter a valid verifier wallet address.')
      return
    }
    await sendTransaction(approved ? 'Verifier approval' : 'Verifier removal', (registry) =>
      registry.setVerifier(verifier, approved),
    )
    event.currentTarget.reset()
  }

  const networkLabel = useMemo(() => {
    if (chainId === null) return 'Not connected'
    if (chainId === 11155111n) return 'Ethereum Sepolia'
    if (chainId === 31337n) return 'Local Anvil'
    return `Chain ${chainId.toString()}`
  }, [chainId])

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Community skill attestation</p>
          <h1>MzansiProof</h1>
        </div>
        <button className="wallet-button" type="button" onClick={() => void connectWallet()} disabled={!hasWallet}>
          {account ? shortenAddress(account) : hasWallet ? 'Connect MetaMask' : 'MetaMask unavailable'}
        </button>
      </header>

      <section className="intro" aria-labelledby="purpose-heading">
        <p className="intro-label">Practical evidence, reviewable on-chain</p>
        <h2 id="purpose-heading">Give real-world skills a durable verification trail.</h2>
        <p>
          Submit a public evidence link. An approved verifier can record a review decision that anyone can inspect.
        </p>
      </section>

      {!isConfigured && (
        <aside className="notice warning" role="status">
          Contract address not configured. Copy <code>frontend/.env.example</code> to <code>frontend/.env</code> and set a deployed address.
        </aside>
      )}
      {error && <aside className="notice error" role="alert">{error}</aside>}
      {notice && <aside className="notice success" role="status">{notice}</aside>}

      <section className="network-strip" aria-label="Wallet and network status">
        <div><span>Wallet</span><strong>{account ? shortenAddress(account) : 'Not connected'}</strong></div>
        <div><span>Network</span><strong>{networkLabel}</strong></div>
        <div><span>Contract</span><strong>{isConfigured ? shortenAddress(contractAddress) : 'Awaiting deployment'}</strong></div>
      </section>

      <div className="workspace">
        <section className="panel submission-panel" aria-labelledby="submit-heading">
          <p className="section-kicker">01 / Claim</p>
          <h2 id="submit-heading">Submit practical experience</h2>
          <p className="muted">Only submit public links. Do not place private or sensitive information on-chain.</p>
          <form onSubmit={(event) => void handleSubmitClaim(event)}>
            <label>Skill<input name="skill" maxLength={120} placeholder="Solar panel installation" required /></label>
            <label>Description<textarea name="description" maxLength={500} placeholder="Installed a small residential solar system" rows={4} required /></label>
            <label>Evidence URL<input name="evidenceURI" type="url" placeholder="https://github.com/..." required /></label>
            <p className="field-note">The app hashes the evidence URL before sending the claim transaction.</p>
            <button type="submit" disabled={Boolean(pendingAction) || !account || !isConfigured}>
              {pendingAction === 'Skill claim submission' ? 'Confirming claim…' : 'Submit claim'}
            </button>
          </form>
        </section>

        <section className="panel verifier-panel" aria-labelledby="verifier-heading">
          <p className="section-kicker">02 / Governance</p>
          <h2 id="verifier-heading">Verifier access</h2>
          {isOwner ? (
            <form onSubmit={(event) => void handleVerifierUpdate(event)}>
              <label>Verifier wallet<input name="verifier" placeholder="0x..." required /></label>
              <label>Permission<select name="approved" defaultValue="true"><option value="true">Approve verifier</option><option value="false">Remove verifier</option></select></label>
              <button type="submit" disabled={Boolean(pendingAction)}>{pendingAction.includes('Verifier') ? 'Confirming change…' : 'Update verifier'}</button>
            </form>
          ) : (
            <p className="muted">Only the contract owner can manage verifiers. Your current wallet is {isVerifier ? 'an approved verifier.' : 'not an approved verifier.'}</p>
          )}
        </section>
      </div>

      <section className="claims-section" aria-labelledby="claims-heading">
        <div className="section-heading">
          <div><p className="section-kicker">03 / Registry</p><h2 id="claims-heading">On-chain claims</h2></div>
          <button className="text-button" type="button" onClick={() => void loadRegistry(account)} disabled={isLoadingClaims || !isConfigured}>
            {isLoadingClaims ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>

        {isLoadingClaims ? <p className="empty-state">Loading claims from the connected network…</p> : claims.length === 0 ? (
          <p className="empty-state">No claims are available on this contract yet.</p>
        ) : (
          <div className="claim-list">
            {claims.map((claim) => <ClaimCard key={claim.id.toString()} claim={claim} canReview={isVerifier && account.toLowerCase() !== claim.claimant.toLowerCase()} pendingAction={pendingAction} onReview={(decision) => void sendTransaction(`${decision} claim`, (registry) => decision === 'Verify' ? registry.verifyClaim(claim.id) : registry.rejectClaim(claim.id))} />)}
          </div>
        )}
      </section>
    </main>
  )
}

function ClaimCard({ claim, canReview, pendingAction, onReview }: { claim: DisplayClaim; canReview: boolean; pendingAction: string; onReview: (decision: 'Verify' | 'Reject') => void }) {
  const reviewed = claim.status !== 'Pending'
  return <article className="claim-card">
    <div className="claim-head"><span className={`status ${claim.status.toLowerCase()}`}>{claim.status}</span><span className="claim-id">Claim #{claim.id.toString()}</span></div>
    <h3>{claim.skill}</h3><p>{claim.description}</p>
    <dl><div><dt>Claimant</dt><dd>{shortenAddress(claim.claimant)}</dd></div><div><dt>Submitted</dt><dd>{formatTimestamp(claim.submittedAt)}</dd></div>{reviewed && <><div><dt>Verifier</dt><dd>{shortenAddress(claim.verifier)}</dd></div><div><dt>Reviewed</dt><dd>{formatTimestamp(claim.reviewedAt)}</dd></div></>}</dl>
    <a href={claim.evidenceURI} target="_blank" rel="noreferrer">Open evidence ↗</a>
    <p className="hash">Evidence hash: {shortenHash(claim.evidenceHash)}</p>
    {canReview && !reviewed && <div className="review-actions"><button type="button" onClick={() => onReview('Verify')} disabled={Boolean(pendingAction)}>{pendingAction === 'Verify claim' ? 'Confirming…' : 'Verify'}</button><button className="reject-button" type="button" onClick={() => onReview('Reject')} disabled={Boolean(pendingAction)}>{pendingAction === 'Reject claim' ? 'Confirming…' : 'Reject'}</button></div>}
  </article>
}

function describeError(error: unknown) {
  if (typeof error === 'object' && error && 'code' in error && error.code === 4001) return 'Transaction was cancelled in MetaMask.'
  if (error instanceof Error) return error.message.replace(/^execution reverted: /, '')
  return 'The requested blockchain action could not be completed.'
}

function shortenAddress(value: string) { return `${value.slice(0, 6)}…${value.slice(-4)}` }
function shortenHash(value: string) { return `${value.slice(0, 10)}…${value.slice(-8)}` }
function formatTimestamp(value: bigint) { return new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(Number(value) * 1000)) }

export default App
