"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdBanner({
  slot,
  className = "",
}: {
  slot?: string;
  className?: string;
}) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-8715120205322652";
  const insRef = useRef<HTMLModElement>(null);
  // null = 충전 여부 확인 중, false = 미충전(접음)
  const [filled, setFilled] = useState<boolean | null>(null);

  useEffect(() => {
    if (!client || !slot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ignore */
    }

    // AdSense가 ins에 data-ad-status="filled"|"unfilled"를 기록한다.
    // 미충전이면 슬롯 전체(여백 포함)를 접어 빈 공간이 남지 않게 한다.
    const ins = insRef.current;
    if (!ins) return;

    const check = () => {
      const status = ins.getAttribute("data-ad-status");
      if (status === "filled") setFilled(true);
      else if (status === "unfilled") setFilled(false);
    };
    check();

    const observer = new MutationObserver(check);
    observer.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });

    // 8초 안에 상태가 안 잡히면(스크립트 차단 등) 접는다.
    const timeout = window.setTimeout(() => {
      if (!ins.getAttribute("data-ad-status")) setFilled(false);
    }, 8000);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [client, slot]);

  if (!client || !slot || filled === false) {
    return null;
  }

  return (
    <aside
      aria-label="광고"
      className={`ad-banner-root overflow-hidden rounded-xl bg-transparent ${className}`}
    >
      <ins
        ref={insRef}
        key={slot}
        className="adsbygoogle block w-full"
        style={{ display: "block", minHeight: 0, height: "auto" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
