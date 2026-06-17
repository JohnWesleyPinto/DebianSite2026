import { useState, useEffect } from 'react'
import { Check, ChevronsUpDown, Loader2, X } from 'lucide-react'
import { Combobox as BaseCombobox } from '@base-ui/react/combobox'

interface Option {
  value: string | number
  label: string
}

interface ComboboxProps {
  value?: string | number
  onChange: (value: string | number | undefined) => void
  onSearchChange: (query: string) => void
  options: Option[]
  placeholder?: string
  searchPlaceholder?: string
  loading?: boolean
  disabled?: boolean
  error?: string
  label?: string
}

export function Combobox({
  value,
  onChange,
  onSearchChange,
  options,
  placeholder = 'Selecione...',
  searchPlaceholder = 'Buscar...',
  loading = false,
  disabled = false,
  error,
  label,
}: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOption, setSelectedOption] = useState<Option | null>(null)

  useEffect(() => {
    if (value !== undefined && value !== null) {
      const found = options.find((opt) => opt.value === value)
      if (found) {
        setSelectedOption(found)
      } else if (!selectedOption || selectedOption.value !== value) {
        setSelectedOption({ value, label: '' })
      }
    } else {
      setSelectedOption(null)
    }
  }, [value, options, selectedOption])

  useEffect(() => {
    if (!open) {
      setSearchQuery('')
    }
  }, [open])

  useEffect(() => {
    if (open) {
      const delayDebounce = setTimeout(() => {
        onSearchChange(searchQuery)
      }, 300)
      return () => clearTimeout(delayDebounce)
    }
  }, [searchQuery, open, onSearchChange])

  const handleValueChange = (nextOption: Option | null) => {
    onChange(nextOption?.value)
  }

  const activeItems = loading ? [] : options

  return (
    <div className="relative w-full space-y-2">
      {label && (
        <label className="block text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
          {label}
        </label>
      )}

      <BaseCombobox.Root
        items={activeItems}
        value={selectedOption}
        onValueChange={handleValueChange}
        open={open}
        onOpenChange={setOpen}
        inputValue={searchQuery}
        onInputValueChange={setSearchQuery}
        itemToStringLabel={(opt) => opt?.label || ''}
        filter={null}
        disabled={disabled}
      >
        <div className="relative">
          <BaseCombobox.Trigger
            className={`w-full flex items-center justify-between bg-slate-950 border rounded-xl px-4 py-3 text-sm font-medium transition-all text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed outline-none select-none focus-visible:border-red-500/50 data-[popup-open]:border-red-500/50 ${error
              ? 'border-red-500/50 text-red-200 focus-visible:ring-2 focus-visible:ring-red-500/20'
              : 'border-slate-800 text-white hover:border-slate-700/80 focus-visible:ring-2 focus-visible:ring-red-500/20'
              }`}
          >
            <span className="truncate">
              <BaseCombobox.Value placeholder={placeholder} />
            </span>
            <div className="flex items-center gap-2 shrink-0">
              {value !== undefined && value !== null && (
                <BaseCombobox.Clear
                  render={<span />}
                  onClick={(e) => {
                    e.stopPropagation()
                    onChange(undefined)
                    setSearchQuery('')
                  }}
                  className="hover:text-red-500 text-slate-500 cursor-pointer p-0.5 border-0 bg-transparent outline-none"
                  aria-label="Clear selection"
                >
                  <X className="w-3.5 h-3.5" />
                </BaseCombobox.Clear>
              )}
              <BaseCombobox.Icon className="text-slate-500">
                <ChevronsUpDown className="w-4 h-4" />
              </BaseCombobox.Icon>
            </div>
          </BaseCombobox.Trigger>

          <BaseCombobox.Portal>
            <BaseCombobox.Positioner
              align="start"
              sideOffset={8}
              className="z-50 w-[var(--anchor-width)]"
            >
              <BaseCombobox.Popup className="w-full bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden outline-none animate-in fade-in slide-in-from-top-1 duration-100">
                <div className="p-2 border-b border-slate-850 flex items-center gap-2">
                  <BaseCombobox.Input
                    placeholder={searchPlaceholder}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 text-xs font-medium"
                    autoFocus
                  />
                </div>

                <div className="max-h-56 overflow-y-auto p-1 space-y-0.5">
                  <BaseCombobox.Status>
                    {loading && (
                      <div className="flex items-center justify-center py-6 text-slate-400 gap-2 text-xs font-semibold">
                        <Loader2 className="w-4 h-4 animate-spin text-red-500" />
                        <span>Buscando...</span>
                      </div>
                    )}
                  </BaseCombobox.Status>

                  <BaseCombobox.Empty>
                    <div className="text-center py-6 text-slate-500 text-xs font-semibold">
                      Nenhum resultado encontrado
                    </div>
                  </BaseCombobox.Empty>

                  <BaseCombobox.List className="outline-none">
                    {(option: Option) => {
                      const isSelected = option.value === value
                      return (
                        <BaseCombobox.Item
                          key={option.value}
                          value={option}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition text-left cursor-pointer select-none outline-none border ${isSelected
                            ? 'bg-red-500/20 text-red-200 border-red-500/30'
                            : 'text-slate-300 border-transparent data-[highlighted]:bg-slate-800/80 data-[highlighted]:text-white'
                            }`}
                        >
                          <span className="truncate">{option.label}</span>
                          <BaseCombobox.ItemIndicator>
                            <Check className="w-4 h-4 text-red-500 shrink-0" />
                          </BaseCombobox.ItemIndicator>
                        </BaseCombobox.Item>
                      )
                    }}
                  </BaseCombobox.List>
                </div>
              </BaseCombobox.Popup>
            </BaseCombobox.Positioner>
          </BaseCombobox.Portal>
        </div>
      </BaseCombobox.Root>

      {error && (
        <p className="text-xs text-red-500 font-medium">{error}</p>
      )}
    </div>
  )
}
