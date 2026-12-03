import { Router } from "express";
import { supabase } from "../lib/supabase";
import { verifyAdmin } from "../middleware/verifyAdmin";

const router = Router();

router.use(verifyAdmin);

// Get dashboard statistics
router.get("/stats", async (_req, res) => {
  try {
    const { count: total, error: totalError } = await supabase
      .from("enquiries")
      .select("*", { count: "exact", head: true });

    const { count: newCount, error: newError } = await supabase
      .from("enquiries")
      .select("*", { count: "exact", head: true })
      .eq("status", "New");

    const { count: contacted, error: contactedError } = await supabase
      .from("enquiries")
      .select("*", { count: "exact", head: true })
      .eq("status", "Contacted");

    const { count: completed, error: completedError } = await supabase
      .from("enquiries")
      .select("*", { count: "exact", head: true })
      .eq("status", "Completed");

    if (totalError || newError || contactedError || completedError) {
      throw new Error("Unable to fetch dashboard statistics.");
    }

    return res.json({
      success: true,
      stats: {
        total: total ?? 0,
        new: newCount ?? 0,
        contacted: contacted ?? 0,
        completed: completed ?? 0,
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
});

// Get enquiries
router.get("/enquiries", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await supabase
      .from("enquiries")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw error;

    return res.json({
      success: true,
      enquiries: data,
      pagination: { page, limit, total: count ?? 0 },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load enquiries.",
    });
  }
});

// Update enquiry status
router.patch("/enquiries/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
      !["New", "Contacted", "Completed"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID or status.",
      });
    }

    const { data, error } = await supabase
      .from("enquiries")
      .update({ status })
      .eq("id", id)
      .select("id, status")
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found or could not be updated.",
      });
    }

    return res.json({ success: true, enquiry: data });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to update enquiry.",
    });
  }
});

// Delete enquiry
router.delete("/enquiries/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const { error } = await supabase
      .from("enquiries")
      .delete()
      .eq("id", id);

    if (error) throw error;

    return res.json({
      success: true,
      message: "Enquiry deleted successfully.",
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to delete enquiry.",
    });
  }
});

export default router;
