"use client";

import { useEffect } from "react";
import { captureWebsitePackageSource } from "@/lib/website-package-attribution";

export default function PackageSourceCapture() {
  useEffect(() => {
    captureWebsitePackageSource(window.location.search, window.sessionStorage);
  }, []);
  return null;
}
