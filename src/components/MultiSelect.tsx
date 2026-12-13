import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import { forwardRef, useState } from "react"
import CheckBox from "./CheckBox"

interface MultiSelectOption {
  value: string
  label: string
  description?: string
}

interface Props {
  options: MultiSelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  className?: string
  contentClassName?: string
  maxHeight?: number
  disabled?: boolean
  size?: "l" | "m" | "s"
}

const MultiSelect = forwardRef<HTMLButtonElement, Props>(
  (
    {
      options,
      value,
      onChange,
      placeholder = "Select roles...",
      className,
      contentClassName,
      maxHeight = 300,
      disabled = false,
      size = "m",
    },
    ref
  ) => {
    const [open, setOpen] = useState(false)

    const handleToggle = (optionValue: string) => {
      if (value.includes(optionValue)) {
        onChange(value.filter((v) => v !== optionValue))
      } else {
        onChange([...value, optionValue])
      }
    }

    const displayText =
      value.length === 0
        ? placeholder
        : value.length === 1
          ? value[0]
          : `${value.length} roles selected`

    return (
      <DropdownMenu.Root open={open} onOpenChange={setOpen}>
        <DropdownMenu.Trigger asChild ref={ref}>
          <button
            className={`select-button ${className || ""} ${size}`}
            disabled={disabled}
          >
            <span>{displayText}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 22 22"
              width="16"
              height="16"
            >
              <path
                fill="currentColor"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 9H7l4 4.5L15 9Z"
              ></path>
            </svg>
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            style={{ maxHeight: `${maxHeight}px` }}
            align="start"
            side="bottom"
            className={`dropdown-container-wrapper multi-select-dropdown ${size} ${contentClassName || ""}`}
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            {options.length === 0 ? (
              <div className="multi-select-empty">No roles available</div>
            ) : (
              options.map((option) => (
                <DropdownMenu.Item
                  key={option.value}
                  className="multi-select-item"
                  onSelect={(e) => {
                    e.preventDefault()
                  }}
                >
                  <div
                    className="item"
                    onClick={() => handleToggle(option.value)}
                  >
                    <CheckBox
                      checked={value.includes(option.value)}
                      onChange={() => {}}
                      size="s"
                      hideHover
                    />
                    <div className="left-slot">
                      <div className="label">{option.label}</div>
                      {option.description && (
                        <div className="info">{option.description}</div>
                      )}
                    </div>
                  </div>
                </DropdownMenu.Item>
              ))
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    )
  }
)

MultiSelect.displayName = "MultiSelect"
export default MultiSelect
