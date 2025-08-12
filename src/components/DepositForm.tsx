import { useState } from 'react'
import { useWallet } from '@aptos-labs/wallet-adapter-react'
import { Lock, X, Calendar, Coins } from 'lucide-react'

interface DepositFormProps {
  onDeposit: () => void
  onCancel: () => void
}

const LOCK_DURATIONS = [
  { label: '1 Hour', seconds: 3600 },
  { label: '1 Day', seconds: 86400 },
  { label: '1 Week', seconds: 604800 },
  { label: '1 Month', seconds: 2592000 },
  { label: '3 Months', seconds: 7776000 },
  { label: '1 Year', seconds: 31536000 },
]

export default function DepositForm({ onDeposit, onCancel }: DepositFormProps) {
  const { signAndSubmitTransaction } = useWallet()
  const [amount, setAmount] = useState('')
  const [selectedDuration, setSelectedDuration] = useState(LOCK_DURATIONS[1])
  const [customDuration, setCustomDuration] = useState('')
  const [useCustomDuration, setUseCustomDuration] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount')
      return
    }

    const lockDurationSeconds = useCustomDuration 
      ? parseInt(customDuration) * 86400 // Convert days to seconds
      : selectedDuration.seconds

    if (lockDurationSeconds <= 0) {
      setError('Please select a valid lock duration')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const transaction = {
        data: {
          function: "vault_addr::time_locked_vault::create_vault" as `${string}::${string}::${string}`,
          functionArguments: [
            Math.floor(parseFloat(amount) * 100000000), // Convert APT to octas
            lockDurationSeconds
          ],
          typeArguments: ["0x1::aptos_coin::AptosCoin"]
        }
      }

      const response = await signAndSubmitTransaction(transaction)
      console.log('Transaction submitted:', response)
      
      // Wait a bit for the transaction to be processed
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      onDeposit()
      onCancel()
    } catch (error) {
      console.error('Deposit failed:', error)
      setError('Transaction failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const unlockDate = new Date(Date.now() + (useCustomDuration ? parseInt(customDuration) * 86400000 : selectedDuration.seconds * 1000))

  return (
    <div className="deposit-form-overlay">
      <div className="deposit-form">
        <div className="form-header">
          <h3>
            <Lock size={20} />
            Create Time-Locked Vault
          </h3>
          <button onClick={onCancel} className="close-button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="amount">
              <Coins size={16} />
              Amount (APT)
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount in APT"
              required
            />
          </div>

          <div className="form-group">
            <label>
              <Calendar size={16} />
              Lock Duration
            </label>
            
            <div className="duration-selector">
              <div className="duration-options">
                {LOCK_DURATIONS.map((duration) => (
                  <button
                    key={duration.label}
                    type="button"
                    className={`duration-option ${!useCustomDuration && selectedDuration.label === duration.label ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedDuration(duration)
                      setUseCustomDuration(false)
                    }}
                  >
                    {duration.label}
                  </button>
                ))}
              </div>

              <div className="custom-duration">
                <label>
                  <input
                    type="checkbox"
                    checked={useCustomDuration}
                    onChange={(e) => setUseCustomDuration(e.target.checked)}
                  />
                  Custom duration (days)
                </label>
                {useCustomDuration && (
                  <input
                    type="number"
                    min="1"
                    value={customDuration}
                    onChange={(e) => setCustomDuration(e.target.value)}
                    placeholder="Days"
                    required
                  />
                )}
              </div>
            </div>
          </div>

          <div className="unlock-preview">
            <p><strong>Unlock Date:</strong> {unlockDate.toLocaleString()}</p>
            <p className="warning">
              ⚠️ Funds will be locked until the unlock date. You cannot withdraw early.
            </p>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="form-actions">
            <button type="button" onClick={onCancel} className="secondary-button">
              Cancel
            </button>
            <button 
              type="submit" 
              className="primary-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating Vault...' : 'Create Vault'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}