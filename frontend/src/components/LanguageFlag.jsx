import { useState } from "react";
import { getLanguageFlagCode } from "../constants";

export default function LanguageFlag({ language }) {
  const code = getLanguageFlagCode(language);
  const [failed, setFailed] = useState(false);

  if (!code || failed) return null;

  return (
    <img
      src={`https://flagcdn.com/24x18/${code}.png`}
      alt={`${language} flag`}
      className="h-3 mr-1 inline-block rounded-[2px] shadow-sm"
      onError={() => setFailed(true)}
    />
  );
}
