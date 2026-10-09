'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

export const MAX_RECORDING_SECONDS = 180; // 3 minutos
export const MIN_RECORDING_SECONDS = 1;

export interface UseAudioRecorderReturn {
  isRecording: boolean;
  recordingTime: number;
  error: string | null;
  startRecording: () => Promise<boolean>;
  stopRecording: () => Promise<Blob | null>;
  cancelRecording: () => void;
  clearError: () => void;
}

function getSupportedMimeType(): string {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return '';
  }

  const candidateTypes = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/aac',
    'audio/ogg;codecs=opus',
    'audio/wav',
  ];

  for (const type of candidateTypes) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }

  return '';
}

export function useAudioRecorder(onAutoStop?: (blob: Blob) => void): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mimeTypeRef = useRef<string>('');

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopMediaTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const cancelRecording = useCallback(() => {
    clearTimer();

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch (err) {
        console.warn('Erro ao interromper MediaRecorder:', err);
      }
    }

    stopMediaTracks();
    audioChunksRef.current = [];
    setIsRecording(false);
    setRecordingTime(0);
  }, [clearTimer, stopMediaTracks]);

  const stopRecording = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      clearTimer();

      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        stopMediaTracks();
        setIsRecording(false);
        setRecordingTime(0);
        resolve(null);
        return;
      }

      recorder.onstop = () => {
        const finalMimeType = mimeTypeRef.current || 'audio/webm';
        const finalBlob = new Blob(audioChunksRef.current, { type: finalMimeType });
        audioChunksRef.current = [];
        stopMediaTracks();
        setIsRecording(false);
        setRecordingTime(0);
        resolve(finalBlob);
      };

      try {
        recorder.stop();
      } catch (err) {
        console.warn('Erro ao chamar recorder.stop():', err);
        stopMediaTracks();
        setIsRecording(false);
        setRecordingTime(0);
        resolve(null);
      }
    });
  }, [clearTimer, stopMediaTracks]);

  const startRecording = useCallback(async (): Promise<boolean> => {
    setError(null);

    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Gravação de áudio não suportada neste navegador.');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = getSupportedMimeType();
      mimeTypeRef.current = mimeType;

      const options = mimeType ? { mimeType } : undefined;
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(250); // Coleta dados em fatias de 250ms
      setIsRecording(true);
      setRecordingTime(0);

      // Inicia contagem do timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          const next = prev + 1;
          if (next >= MAX_RECORDING_SECONDS) {
            // Teto de 3 minutos atingido -> auto-stop
            stopRecording().then((blob) => {
              if (blob && onAutoStop) {
                onAutoStop(blob);
              }
            });
            return MAX_RECORDING_SECONDS;
          }
          return next;
        });
      }, 1000);

      return true;
    } catch (err: any) {
      console.error('Erro ao acessar microfone:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Permissão de microfone negada. Permita o microfone no navegador para gravar relatos.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('Nenhum microfone encontrado neste dispositivo.');
      } else {
        setError('Não foi possível iniciar a gravação de áudio.');
      }
      stopMediaTracks();
      return false;
    }
  }, [onAutoStop, stopMediaTracks, stopRecording]);

  // Cleanup garantido no unmount
  useEffect(() => {
    return () => {
      clearTimer();
      stopMediaTracks();
    };
  }, [clearTimer, stopMediaTracks]);

  return {
    isRecording,
    recordingTime,
    error,
    startRecording,
    stopRecording,
    cancelRecording,
    clearError,
  };
}
