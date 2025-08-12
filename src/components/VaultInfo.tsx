import { Clock, Coins, Lock, Unlock, Calendar } from 'lucide-react'

interface VaultData {
  balance: number
  unlockTime: number
  initialDeposit: number
  lockDuration: number
}

interface VaultInfoProps {
  vaultData: VaultData
}

export default function VaultInfo({ vaultData }: VaultInfoProps) {
  const currentTime = Math.floor(Date.now() / 1000)
  const isUnlocked = currentTime >= vaultData.unlockTime
  const timeRemaining = Math.max(0, vaultData.unlockTime - currentTime)
  
  const formatTime = (seconds: number) => {
    if (seconds === 0) return 'Unlocked'
    
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m ${secs}s`
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`
    } else {
      return `${secs}s`
    }
  }

  const formatDuration = (seconds: number) => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    
    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''}${hours > 0 ? ` ${hours}h` : ''}`
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''}`
    } else {
      return `${Math.floor(seconds / 60)} minute${Math.floor(seconds / 60) > 1 ? 's' : ''}`
    }
  }

  const progressPercentage = isUnlocked ? 100 : 
    ((Date.now() / 1000 - (vaultData.unlockTime - vaultData.lockDuration)) / vaultData.lockDuration) * 100

  return (
    <div className="vault-info">
      <div className="vault-header">
        <h3>
          {isUnlocked ? <Unlock size={20} /> : <Lock size={20} />}
          Vault Status: {isUnlocked ? 'Unlocked' : 'Locked'}
        </h3>
      </div>

      <div className="vault-stats">
        <div className="stat-item">
          <div className="stat-icon">
            <Coins size={20} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Balance</span>
            <span className="stat-value">{(vaultData.balance / 100000000).toFixed(4)} APT</span>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-icon">
            <Calendar size={20} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Lock Duration</span>
            <span className="stat-value">{formatDuration(vaultData.lockDuration)}</span>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-icon">
            <Clock size={20} />
          </div>
          <div className="stat-content">
            <span className="stat-label">
              {isUnlocked ? 'Available for Claim' : 'Time Remaining'}
            </span>
            <span className={`stat-value ${isUnlocked ? 'unlocked' : 'locked'}`}>
              {formatTime(timeRemaining)}
            </span>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-icon">
            <Calendar size={20} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Unlock Date</span>
            <span className="stat-value">
              {new Date(vaultData.unlockTime * 1000).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <div className="vault-progress">
        <div className="progress-header">
          <span>Vesting Progress</span>
          <span>{Math.round(progressPercentage)}%</span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${Math.min(100, progressPercentage)}%` }}
          />
        </div>
        <div className="progress-labels">
          <span>Start</span>
          <span>Unlock</span>
        </div>
      </div>

      {isUnlocked && (
        <div className="unlock-notification">
          <Unlock size={16} />
          <span>Your vault is now unlocked and ready for withdrawal!</span>
        </div>
      )}
    </div>
  )
}