type SwitchProps = {
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Switch({ checked, onChange }: SwitchProps) {
  return (
    <input
      type="checkbox"
      className="relative m-0 h-5.5 w-9.5 cursor-pointer appearance-none rounded-full bg-[#d0d7de] transition-colors duration-150 before:absolute before:top-0.75 before:left-0.75 before:h-4 before:w-4 before:rounded-full before:bg-white before:transition-transform before:duration-150 before:content-[''] checked:bg-[#2da44e] checked:before:translate-x-4"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
  )
}
