import { useEffect, useRef, useState } from "react";
import { FaCamera, FaTimes } from "react-icons/fa";

/**
 * Camera face-presence gate. This browser-native check confirms a face is in
 * frame; it is NOT biometric identity matching and does not save an image.
 */
export default function WorkerFaceCheck({ onVerified, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function openCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera access requires HTTPS and a supported browser.");
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraReady(true);
      } catch (err) {
        setError(err?.name === "NotAllowedError"
          ? "Allow camera access in your browser to continue."
          : err?.message || "Unable to open the camera.");
      }
    }
    void openCamera();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  const checkFace = async () => {
    setError("");
    if (!cameraReady || !videoRef.current) return;
    if (!("FaceDetector" in window)) {
      setError("This browser does not provide built-in face detection. Use an updated Chrome browser; identity matching is not available in this version.");
      return;
    }
    setChecking(true);
    try {
      const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 2 });
      const faces = await detector.detect(videoRef.current);
      if (!faces.length) {
        setError("No face detected. Move into the camera frame and try again.");
        return;
      }
      onVerified();
    } catch {
      setError("Face detection failed. Adjust the lighting and try again.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] grid place-items-end bg-ink/65 p-0 sm:place-items-center sm:p-4"
      role="dialog" aria-modal="true" aria-label="Worker camera face check">
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-float sm:rounded-3xl sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-plum-900">Face check before start</h2>
            <p className="mt-1 text-sm text-muted">Allow the camera and keep your face in view.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close face check"
            className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-paper">
            <FaTimes />
          </button>
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl bg-[#101d30]">
          <video ref={videoRef} autoPlay muted playsInline className="aspect-video w-full object-cover" />
        </div>
        <p className="mt-3 rounded-xl bg-paper p-3 text-xs leading-relaxed text-muted">
          This check detects whether a face is visible only. It does not confirm that it is the registered worker, and no camera image is saved.
        </p>
        {error && <p role="alert" className="mt-3 rounded-xl bg-[#f7e4e8] p-3 text-sm font-semibold text-bad">{error}</p>}
        <button type="button" onClick={checkFace} disabled={!cameraReady || checking}
          className="btn btn-plum btn-lg mt-4 w-full">
          <FaCamera /> {checking ? "Checking face…" : "Check face and continue"}
        </button>
      </div>
    </div>
  );
}
