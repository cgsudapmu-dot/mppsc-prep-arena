'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card className="m-4 border-[var(--color-danger)]/40">
          <CardContent className="flex flex-col items-center py-8 text-center">
            <div className="mb-2 text-3xl">🦉</div>
            <h3 className="font-display text-base font-bold">Something went wrong</h3>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {this.state.message}
            </p>
            <Button
              className="mt-4"
              onClick={() => this.setState({ hasError: false, message: '' })}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      );
    }
    return this.props.children;
  }
}
