import React from 'react';
import { Bot, RefreshCcw, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ServerStatusProps {
  status: 'connecting' | 'error';
  onRetry?: () => void;
}

export default function ServerStatus({ status, onRetry }: ServerStatusProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center h-full">
      {status === 'connecting' ? (
        <>
          <div className="relative mb-4">
            <Bot className="w-12 h-12 text-primary/40" />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
              <RefreshCcw className="w-3.5 h-3.5 text-primary animate-spin" />
            </div>
          </div>
          <h3 className="text-lg font-medium mb-1">Verbindung wird hergestellt...</h3>
          <p className="text-slate-500 max-w-xs mb-4">
            Wir verbinden Sie mit dem UnfallRescue Assistant. Dies kann einen Moment dauern.
          </p>
        </>
      ) : (
        <>
          <div className="relative mb-4">
            <Bot className="w-12 h-12 text-slate-300" />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            </div>
          </div>
          <h3 className="text-lg font-medium mb-1">Verbindungsfehler</h3>
          <p className="text-slate-500 max-w-xs mb-4">
            Bei der Verbindung mit dem UnfallRescue Assistant ist ein Fehler aufgetreten. Bitte versuchen Sie es noch einmal.
          </p>
          <Button onClick={onRetry} className="px-4">
            <RefreshCcw className="w-4 h-4 mr-2" />
            Erneut versuchen
          </Button>
        </>
      )}
    </div>
  );
}