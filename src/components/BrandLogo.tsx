import React from "react";

export function BrandLogo() {
  return (
    <div className="flex items-center select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.jpg"
        alt="Recruitment Management 360"
        className="h-11 w-auto object-contain"
      />
    </div>
  );
}
