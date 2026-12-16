"use client";

import { createContext, useContext } from "react";

/**
 * True when the invitation is being shown as a locked *review* preview
 * (status = "review"): a watermark is drawn over it and the RSVP form is
 * disabled, so a customer can review the design but can't use it for a real
 * event until it's paid for and published.
 */
export const PreviewContext = createContext(false);

export const usePreview = () => useContext(PreviewContext);
