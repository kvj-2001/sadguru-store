import React from 'react';

export default function BrandLogo({ size = 44, logoUrl = '' }) {
  if (logoUrl && logoUrl.trim()) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          borderRadius: '50%',
          overflow: 'hidden',
          background: '#fff',
          flexShrink: 0,
        }}
      >
        <img
          src={logoUrl}
          alt="Sadguru Aarogyaa Niilayam Logo"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Sadguru Aarogyaa Niilayam Logo"
      style={{ flexShrink: 0 }}
    >
      <circle cx="32" cy="32" r="30" fill="#EEF6E7" stroke="#4E9A18" strokeWidth="2.5" />
      {/* Placeholder emblem — upload the official Sadguru Aarogyaa Niilayam logo in Admin -> Store Settings */}
      <circle cx="32" cy="12" r="2.6" fill="#E8A828" />
      <circle cx="22" cy="15" r="2.2" fill="#4E9A18" />
      <circle cx="42" cy="15" r="2.2" fill="#4E9A18" />
      <circle cx="15" cy="22" r="1.9" fill="#197B9C" />
      <circle cx="49" cy="22" r="1.9" fill="#197B9C" />
      <circle cx="32" cy="24" r="5" fill="#197B9C" />
      <path
        d="M17 29C22.5 34.5 27.5 36.5 32 36.5C36.5 36.5 41.5 34.5 47 29"
        stroke="#4E9A18"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M24 51C26.5 43.5 29.5 39 32 39C34.5 39 37.5 43.5 40 51"
        stroke="#197B9C"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M32 36V44"
        stroke="#4E9A18"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
