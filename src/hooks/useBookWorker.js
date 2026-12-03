import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { createBooking } from "../services/bookingService";

/** Shared booking flow for the worker card and the worker sheet. */
export function useBookWorker({ customerLocation, hasActiveBooking }) {
  const { user, profile, role, emailVerified } = useAuth();
  const navigate = useNavigate();
  const { region } = useRegion();
  const [busyId, setBusyId] = useState(null);

  const book = async (worker, offeredAmount, workDescription, estimatedHours, scheduledDate, scheduledTime, paymentMethod = "Cash") => {
    if (!user) {
      toast("Log in to book a worker.");
      navigate("/login");
      return false;
    }
    if (!emailVerified) {
      toast.error("Please confirm your email first.");
      navigate("/verify-email");
      return false;
    }
    if (role === "worker") {
      toast.error("You're signed in as a worker. Use a customer account to book.");
      return false;
    }
    if (hasActiveBooking) {
      toast.error("You already have an active request. Cancel it to book someone else.");
      return false;
    }
    if (!customerLocation) {
      toast.error("We need your location so the worker can find you. Allow location access and try again.");
      return false;
    }
    if (!worker.uid) {
      toast.error("This worker's profile is incomplete and can't be booked yet.");
      return false;
    }

    setBusyId(worker.id);
    try {
      await createBooking({
        customerId: user.uid,
        customerName: profile?.name || user.displayName || "Customer",
        customerPhone: profile?.phone || null,
        customerLat: customerLocation.lat,
        customerLng: customerLocation.lng,
        worker,
        offeredAmount,
        workDescription,
        estimatedHours,
        scheduledDate,
        scheduledTime,
        scheduledTz: region.timeZone,
        country: region.code,
        paymentMethod,
      });
      toast.success(`Request sent to ${worker.name}.`);
      return true;
    } catch (error) {
      console.error("Booking failed:", error);
      toast.error(
        error.code === "permission-denied"
          ? "Booking was blocked by Firestore rules."
          : "Couldn't send the request. Check your connection and try again."
      );
      return false;
    } finally {
      setBusyId(null);
    }
  };

  return { book, busyId };
}
