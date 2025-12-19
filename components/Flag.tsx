import CountryFlag from "react-country-flag";

interface FlagProps {
  countryCode: string;
  className?: string;
}

export default function Flag({ countryCode, className }: FlagProps) {
  if (!countryCode) return <span className={className}>🏳️</span>;
  
  return (
    <CountryFlag 
      countryCode={countryCode} 
      svg 
      className={className}
      style={{ fontSize: "inherit", lineHeight: "1" }}
    />
  );
}
