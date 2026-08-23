import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

export default function PasswordInput({ value, onChange, placeholder = "********", ...rest }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        className="input input-bordered w-full pr-11 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
        value={value}
        onChange={onChange}
        {...rest}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-base-content/40 hover:text-base-content/70 transition-colors"
        aria-label={visible ? "Hide password" : "Show password"}
        tabIndex={-1}
      >
        {visible ? <EyeOffIcon className="size-[18px]" /> : <EyeIcon className="size-[18px]" />}
      </button>
    </div>
  );
}
