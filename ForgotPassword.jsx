import React from "react";

const AuthInput = ({ label, type = "text", value, onChange, placeholder, required, icon }) => {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-400 mb-1.5 block">{label}</span>
      <div className="relative">
        {icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">{icon}</span>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`w-full ${icon ? "pl-10" : "pl-4"} pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-accent-violet/60 focus:border-accent-violet/60 transition-all light:bg-slate-50`}
        />
      </div>
    </label>
  );
};

export default AuthInput;
