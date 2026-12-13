import React from "react"
import { useAtom, useSetAtom } from "jotai"
import { useNavigate } from "react-router-dom"
import { sidebarVisibleAtom, toggleSidebarAtom } from "../atoms/sidebarState"
import { keymapModalVisibleAtom } from "../atoms/modalState"
import ModelSelect from "./ModelSelect"
import { logout } from "../helper/auth"

type Props = {
  showHelpButton?: boolean
  showModelSelect?: boolean
}

const Header = ({ showHelpButton = false, showModelSelect = false }: Props) => {
  const navigate = useNavigate()
  const toggleSidebar = useSetAtom(toggleSidebarAtom)
  const setKeymapModalVisible = useSetAtom(keymapModalVisibleAtom)
  const [isSidebarVisible] = useAtom(sidebarVisibleAtom)

  const handleLogout = async () => {
    try {
      await logout()
      navigate("/login")
    } catch (error) {
      console.error("Logout error:", error)
      // Even if logout fails, redirect to login
      navigate("/login")
    }
  }

  const onClose = () => {
    toggleSidebar()
  }

  return (
    <div className={`app-header ${isSidebarVisible ? "sidebar-visible" : ""}`}>
      <div className="header-content">
        <div className="left-side">
          <div className="menu-container">
            <button
              className="menu-btn"
              onClick={onClose}
            >
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
              </svg>
            </button>
            {showModelSelect && <ModelSelect />}
          </div>
          <h1 className="app-title"></h1>
        </div>
        <div className="right-side">
          {showHelpButton && (
            <button
              className="help-btn"
              onMouseEnter={() => setKeymapModalVisible(true)}
              onMouseLeave={() => setKeymapModalVisible(false)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
              </svg>
            </button>
          )}
          <button
            className="logout-btn"
            onClick={handleLogout}
            style={{
              background: 'transparent',
              border: '1px solid currentColor',
              borderRadius: '4px',
              padding: '6px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '14px',
              color: 'inherit',
              transition: 'opacity 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.7'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
            </svg>
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}

export default React.memo(Header) 