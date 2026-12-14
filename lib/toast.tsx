'use client';

import React from 'react';
import { toast as rtToast, type ToastOptions } from 'react-toastify';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
} from 'lucide-react';

export const notify = {
  xp: (msg: string, opts?: ToastOptions) =>
    rtToast.success(msg, {
      autoClose: 1800,
      icon: <Sparkles className="h-5 w-5 text-[#FBBF24]" />,
      ...opts,
    }),
  success: (msg: string, opts?: ToastOptions) =>
    rtToast.success(msg, {
      icon: <CheckCircle2 className="h-5 w-5 text-[#10B981]" />,
      ...opts,
    }),
  error: (msg: string, opts?: ToastOptions) =>
    rtToast.error(msg, {
      icon: <AlertCircle className="h-5 w-5 text-[#EF4444]" />,
      ...opts,
    }),
  info: (msg: string, opts?: ToastOptions) =>
    rtToast.info(msg, {
      icon: <Info className="h-5 w-5 text-[#06B6D4]" />,
      ...opts,
    }),
  warning: (msg: string, opts?: ToastOptions) =>
    rtToast.warning(msg, {
      icon: <AlertTriangle className="h-5 w-5 text-[#F59E0B]" />,
      ...opts,
    }),
};
