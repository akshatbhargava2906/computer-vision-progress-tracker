import { useState, useEffect, useCallback } from "react";
import { auth, signInWithGoogle, signOutUser, onAuthStateChanged, loadProgress, saveProgress } from "./firebase";

const PHASES = [
  {
    id: "p0",
    label: "Phase 0",
    title: "Prerequisites",
    weeks: "Weeks 1–3",
    color: "#6b7280",
    accent: "#9ca3af",
    topics: [
      { id: "p0_t1", text: "Linear algebra: matrix ops, eigenvalues, SVD" },
      { id: "p0_t2", text: "Calculus: partial derivatives, chain rule" },
      { id: "p0_t3", text: "Probability: Gaussian, Bayes, MLE" },
      { id: "p0_t4", text: "NumPy proficiency — write conv ops by hand" },
      { id: "p0_t5", text: "Matplotlib / seaborn for visualization" },
      { id: "p0_t6", text: "OpenCV installation and basics" },
      { id: "p0_t7", text: "PyTorch fundamentals (tensors, autograd)" },
      { id: "p0_t8", text: "Watch 3Blue1Brown — Essence of Linear Algebra" },
      { id: "p0_t9", text: "fast.ai Part 1 — practical deep learning" },
    ],
  },
  {
    id: "p1",
    label: "Phase 1",
    title: "Classical CV",
    weeks: "Weeks 4–7",
    color: "#0d9488",
    accent: "#2dd4bf",
    topics: [
      { id: "p1_t1", text: "Image representation: pixels, channels, color spaces (RGB, HSV, LAB)" },
      { id: "p1_t2", text: "Spatial filtering: Gaussian, median, bilateral filter" },
      { id: "p1_t3", text: "Edge detection: Sobel & Canny from scratch in NumPy" },
      { id: "p1_t4", text: "Feature descriptors: SIFT, ORB, HOG" },
      { id: "p1_t5", text: "Corner detection: Harris, Shi-Tomasi" },
      { id: "p1_t6", text: "Morphological ops: erosion, dilation, opening, closing" },
      { id: "p1_t7", text: "Homography and geometric transforms" },
      { id: "p1_t8", text: "Optical flow: Lucas-Kanade, Farnebäck" },
      { id: "p1_p1", text: "PROJECT: Edge detection pipeline on 10+ images", isProject: true },
      { id: "p1_p2", text: "PROJECT: SIFT feature matching with homography", isProject: true },
      { id: "p1_p3", text: "PROJECT: Classic lane detection (HSV + Hough)", isProject: true },
      { id: "p1_p4", text: "PROJECT: Real-time optical flow via webcam", isProject: true },
      { id: "p1_test1", text: "TEST: HOG + SVM on Intel Image Classification >80%", isTest: true },
    ],
  },
  {
    id: "p2",
    label: "Phase 2",
    title: "Deep Learning for CV",
    weeks: "Weeks 8–13",
    color: "#1d4ed8",
    accent: "#60a5fa",
    topics: [
      { id: "p2_t1", text: "CNN fundamentals: convolution math, stride, padding, receptive field" },
      { id: "p2_t2", text: "Training mechanics: SGD, Adam, LR schedules, weight decay" },
      { id: "p2_t3", text: "BatchNorm and Dropout — understand the math" },
      { id: "p2_t4", text: "Implement AlexNet from scratch" },
      { id: "p2_t5", text: "Implement VGG from scratch" },
      { id: "p2_t6", text: "Implement ResNet from scratch" },
      { id: "p2_t7", text: "EfficientNet — understand compound scaling" },
      { id: "p2_t8", text: "Transfer learning: feature extraction vs. fine-tuning" },
      { id: "p2_t9", text: "Data augmentation: MixUp, CutMix, RandAugment" },
      { id: "p2_t10", text: "CS231n — watch all lectures" },
      { id: "p2_t11", text: "CS231n — Assignment 1" },
      { id: "p2_t12", text: "CS231n — Assignment 2" },
      { id: "p2_t13", text: "CS231n — Assignment 3" },
      { id: "p2_r1", text: "READ: Deep Residual Learning paper (He et al., 2015)", isPaper: true },
      { id: "p2_r2", text: "READ: Batch Normalization paper (Ioffe & Szegedy, 2015)", isPaper: true },
      { id: "p2_p1", text: "PROJECT: CNN from scratch on CIFAR-10 >85%", isProject: true },
      { id: "p2_p2", text: "PROJECT: Fine-tune ResNet-50 on custom dataset", isProject: true },
      { id: "p2_p3", text: "PROJECT: Training framework with WandB logging", isProject: true },
      { id: "p2_p4", text: "PROJECT: GradCAM visualizations on ResNet", isProject: true },
      { id: "p2_test1", text: "TEST: Dogs vs Cats >99% accuracy", isTest: true },
    ],
  },
  {
    id: "p3a",
    label: "Phase 3A",
    title: "Object Detection",
    weeks: "Weeks 14–18",
    color: "#7c3aed",
    accent: "#a78bfa",
    topics: [
      { id: "p3a_t1", text: "Anchor boxes, IoU, NMS — implement from scratch" },
      { id: "p3a_t2", text: "Two-stage: R-CNN → Fast R-CNN → Faster R-CNN" },
      { id: "p3a_t3", text: "Single-stage: SSD, RetinaNet (focal loss)" },
      { id: "p3a_t4", text: "YOLO v5 and v8 — train and fine-tune" },
      { id: "p3a_t5", text: "DETR — end-to-end detection transformer" },
      { id: "p3a_t6", text: "mAP metric — compute from first principles" },
      { id: "p3a_r1", text: "READ: Faster R-CNN paper (Ren et al.)", isPaper: true },
      { id: "p3a_r2", text: "READ: YOLOv3 paper (Redmon)", isPaper: true },
      { id: "p3a_r3", text: "READ: DETR paper (Carion et al.)", isPaper: true },
      { id: "p3a_p1", text: "PROJECT: Train YOLOv8 on custom Roboflow dataset", isProject: true },
      { id: "p3a_p2", text: "PROJECT: Real-time detection app with FPS display", isProject: true },
    ],
  },
  {
    id: "p3b",
    label: "Phase 3B",
    title: "Segmentation",
    weeks: "Weeks 14–18",
    color: "#be123c",
    accent: "#fb7185",
    topics: [
      { id: "p3b_t1", text: "Semantic segmentation: FCN, DeepLab v3+" },
      { id: "p3b_t2", text: "U-Net architecture — implement from scratch" },
      { id: "p3b_t3", text: "Instance segmentation: Mask R-CNN" },
      { id: "p3b_t4", text: "Panoptic segmentation — concepts" },
      { id: "p3b_t5", text: "SAM (Segment Anything Model) by Meta" },
      { id: "p3b_t6", text: "Evaluation: IoU, Dice coefficient, pixel accuracy" },
      { id: "p3b_r1", text: "READ: U-Net paper (Ronneberger et al.)", isPaper: true },
      { id: "p3b_r2", text: "READ: Mask R-CNN paper (He et al.)", isPaper: true },
      { id: "p3b_r3", text: "READ: SAM paper (Kirillov et al.)", isPaper: true },
      { id: "p3b_p1", text: "PROJECT: U-Net on CamVid road segmentation", isProject: true },
      { id: "p3b_p2", text: "PROJECT: SAM zero-shot demo with point prompts", isProject: true },
      { id: "p3b_p3", text: "PROJECT: Medical image seg on DRIVE retinal dataset", isProject: true },
    ],
  },
  {
    id: "p4",
    label: "Phase 4",
    title: "Advanced Topics",
    weeks: "Weeks 19–28",
    color: "#b45309",
    accent: "#fbbf24",
    topics: [
      { id: "p4_t1", text: "Vision Transformers: ViT, DeiT, Swin Transformer" },
      { id: "p4_t2", text: "Self-attention for images, patch embeddings, pos. encoding" },
      { id: "p4_t3", text: "GANs: DCGAN, StyleGAN2, conditional GAN" },
      { id: "p4_t4", text: "Diffusion models: DDPM, Stable Diffusion UNet+CLIP" },
      { id: "p4_t5", text: "3D CV: point clouds, NeRF, 3D Gaussian Splatting" },
      { id: "p4_t6", text: "Monocular depth estimation: MiDaS, ZoeDepth" },
      { id: "p4_t7", text: "Multimodal: CLIP, BLIP-2, LLaVA, Florence" },
      { id: "p4_t8", text: "Vision-language tasks: image captioning, VQA" },
      { id: "p4_r1", text: "READ: ViT paper — An Image is Worth 16x16 Words", isPaper: true },
      { id: "p4_r2", text: "READ: CLIP paper (Radford et al., 2021)", isPaper: true },
      { id: "p4_r3", text: "READ: MAE paper (He et al., 2022)", isPaper: true },
      { id: "p4_r4", text: "READ: NeRF paper (Mildenhall et al.)", isPaper: true },
      { id: "p4_p1", text: "PROJECT: Fine-tune Swin Transformer vs ResNet-50 comparison", isProject: true },
      { id: "p4_p2", text: "PROJECT: DCGAN trained on CelebA", isProject: true },
      { id: "p4_p3", text: "PROJECT: CLIP zero-shot classifier (no training data)", isProject: true },
      { id: "p4_p4", text: "PROJECT: Monocular depth on personal photos with MiDaS", isProject: true },
    ],
  },
  {
    id: "p5",
    label: "Phase 5",
    title: "Production & Portfolio",
    weeks: "Weeks 29–40",
    color: "#166534",
    accent: "#4ade80",
    topics: [
      { id: "p5_t1", text: "Model optimization: INT8 quantization, pruning, distillation" },
      { id: "p5_t2", text: "ONNX export and cross-framework inference" },
      { id: "p5_t3", text: "TorchScript and TensorRT" },
      { id: "p5_t4", text: "TorchServe for model serving" },
      { id: "p5_t5", text: "FastAPI + uvicorn REST inference endpoint" },
      { id: "p5_t6", text: "Experiment tracking with WandB (start in Phase 2)" },
      { id: "p5_t7", text: "Docker — containerize an inference service" },
      { id: "p5_t8", text: "GitHub repo: cv-fundamentals" },
      { id: "p5_t9", text: "GitHub repo: cifar10-cnn-from-scratch" },
      { id: "p5_t10", text: "GitHub repo: transfer-learning-toolkit" },
      { id: "p5_t11", text: "GitHub repo: realtime-object-detector (with GIF)" },
      { id: "p5_t12", text: "GitHub repo: medical-image-segmentation" },
      { id: "p5_t13", text: "GitHub repo: clip-zero-shot-classifier" },
      { id: "p5_t14", text: "GitHub repo: geolocation-ai (your flagship project)" },
      { id: "p5_t15", text: "GitHub repo: cv-paper-implementations" },
      { id: "p5_t16", text: "GitHub profile README with pinned projects" },
      { id: "p5_t17", text: "READ: Designing ML Systems — Chip Huyen", isPaper: true },
    ],
  },
];

const ALL_ITEMS = PHASES.flatMap((p) => p.topics);
const TOTAL = ALL_ITEMS.length;

const TAG_STYLES = {
  isProject: { bg: "#1e3a5f", color: "#60a5fa", label: "PROJECT" },
  isTest: { bg: "#1a2e1a", color: "#4ade80", label: "TEST" },
  isPaper: { bg: "#2d1b1b", color: "#f87171", label: "PAPER" },
};

function getTag(item) {
  if (item.isProject) return TAG_STYLES.isProject;
  if (item.isTest) return TAG_STYLES.isTest;
  if (item.isPaper) return TAG_STYLES.isPaper;
  return null;
}

export default function CVChecklist() {
  const [checked, setChecked] = useState({});
  const [expanded, setExpanded] = useState({ p0: true });
  const [filter, setFilter] = useState("all");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const data = await loadProgress(u.uid);
        setChecked(data);
      } else {
        setChecked({});
      }
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  const toggle = useCallback((id) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (auth.currentUser) saveProgress(auth.currentUser.uid, next);
      return next;
    });
  }, []);

  const toggleAll = useCallback((phaseId, items) => {
    setChecked((prev) => {
      const allDone = items.every((i) => prev[i.id]);
      const next = { ...prev };
      items.forEach((i) => { next[i.id] = !allDone; });
      if (auth.currentUser) saveProgress(auth.currentUser.uid, next);
      return next;
    });
  }, []);

  const phaseProgress = (phase) => {
    const items = phase.topics;
    const done = items.filter((i) => checked[i.id]).length;
    return { done, total: items.length, pct: Math.round((done / items.length) * 100) };
  };

  const totalDone = ALL_ITEMS.filter((i) => checked[i.id]).length;
  const overallPct = Math.round((totalDone / TOTAL) * 100);

  const filterItems = (items) => {
    if (filter === "all") return items;
    if (filter === "remaining") return items.filter((i) => !checked[i.id]);
    if (filter === "done") return items.filter((i) => checked[i.id]);
    if (filter === "projects") return items.filter((i) => i.isProject || i.isTest || i.isPaper);
    return items;
  };

  if (authLoading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "'DM Mono', monospace", color: "#4b5563", fontSize: 13, background: "#0a0a0f" }}>
      loading...
    </div>
  );

  if (!user) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0a0a0f", fontFamily: "'DM Mono', 'Courier New', monospace", color: "#e2e8f0", gap: 20 }}>
      <div style={{ fontSize: 10, letterSpacing: "0.2em", color: "#4b5563" }}>COMPUTER VISION MASTERY</div>
      <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 600, color: "#f8fafc", letterSpacing: "-0.02em" }}>Learning Roadmap</div>
      <div style={{ fontSize: 12, color: "#4b5563", marginBottom: 8 }}>Sign in to sync progress across devices</div>
      <button onClick={signInWithGoogle} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 6, border: "1px solid #2a2a3e", background: "#0f0f1a", color: "#e2e8f0", fontSize: 13, fontFamily: "inherit", cursor: "pointer" }}>
        <svg width="16" height="16" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        Sign in with Google
      </button>
    </div>
  );

  return (
    <div style={{
      fontFamily: "'DM Mono', 'Courier New', monospace",
      background: "#0a0a0f",
      minHeight: "100vh",
      padding: "0 0 60px",
      color: "#e2e8f0",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Space+Grotesk:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        .phase-card { transition: border-color 0.2s; }
        .phase-card:hover { border-color: rgba(255,255,255,0.12) !important; }
        .topic-row { transition: background 0.15s, opacity 0.15s; cursor: pointer; }
        .topic-row:hover { background: rgba(255,255,255,0.04) !important; }
        .topic-row.done-row { opacity: 0.45; }
        .topic-row.done-row:hover { opacity: 0.65; }
        .check-box { transition: background 0.15s, border-color 0.15s, transform 0.1s; flex-shrink: 0; }
        .topic-row:hover .check-box { transform: scale(1.1); }
        .expand-btn { transition: transform 0.2s; }
        .expand-btn.open { transform: rotate(90deg); }
        .filter-btn { transition: background 0.15s, color 0.15s; }
        .phase-header { cursor: pointer; transition: background 0.15s; }
        .phase-header:hover { background: rgba(255,255,255,0.03) !important; }
        .progress-fill { transition: width 0.4s cubic-bezier(0.4,0,0.2,1); }
        .tick-all-btn { transition: opacity 0.15s; opacity: 0; }
        .phase-header:hover .tick-all-btn { opacity: 1; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "32px 24px 24px", borderBottom: "1px solid #1e1e2e" }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 10, letterSpacing: "0.2em", color: "#4b5563", marginBottom: 6, fontWeight: 400 }}>COMPUTER VISION MASTERY</div>
              <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, fontWeight: 600, margin: 0, color: "#f8fafc", letterSpacing: "-0.02em" }}>
                Learning Roadmap
              </h1>
              <div style={{ fontSize: 12, color: "#4b5563", marginTop: 4 }}>9–10 months · {TOTAL} checkpoints</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 36, fontWeight: 600, color: "#f8fafc", lineHeight: 1 }}>{overallPct}<span style={{ fontSize: 16, color: "#6b7280" }}>%</span></div>
                <div style={{ fontSize: 11, color: "#4b5563", marginTop: 2 }}>{totalDone} / {TOTAL} done</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {user.photoURL && <img src={user.photoURL} alt="" style={{ width: 20, height: 20, borderRadius: "50%" }} />}
                <span style={{ fontSize: 11, color: "#4b5563" }}>{user.displayName || user.email}</span>
                <button onClick={signOutUser} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, border: "1px solid #2a2a3e", background: "transparent", color: "#4b5563", cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.05em" }}>
                  sign out
                </button>
              </div>
            </div>
          </div>

          {/* Overall progress bar */}
          <div style={{ marginTop: 20, background: "#1a1a2e", borderRadius: 4, height: 6, overflow: "hidden" }}>
            <div className="progress-fill" style={{ height: "100%", width: `${overallPct}%`, background: "linear-gradient(90deg, #1d4ed8, #7c3aed, #0d9488)", borderRadius: 4 }} />
          </div>

          {/* Phase mini-indicators */}
          <div style={{ display: "flex", gap: 4, marginTop: 10 }}>
            {PHASES.map((p) => {
              const { pct } = phaseProgress(p);
              return (
                <div key={p.id} title={`${p.title}: ${pct}%`} style={{ flex: 1, height: 3, background: "#1a1a2e", borderRadius: 2, overflow: "hidden" }}>
                  <div className="progress-fill" style={{ height: "100%", width: `${pct}%`, background: p.accent, borderRadius: 2 }} />
                </div>
              );
            })}
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: 6, marginTop: 20, flexWrap: "wrap" }}>
            {[
              { key: "all", label: "All" },
              { key: "remaining", label: "Remaining" },
              { key: "done", label: "Completed" },
              { key: "projects", label: "Projects & Papers" },
            ].map(({ key, label }) => (
              <button key={key} className="filter-btn" onClick={() => setFilter(key)} style={{
                padding: "5px 12px", borderRadius: 4, fontSize: 11, fontFamily: "inherit", cursor: "pointer", fontWeight: 400,
                border: `1px solid ${filter === key ? "#3b82f6" : "#1e1e2e"}`,
                background: filter === key ? "rgba(59,130,246,0.12)" : "transparent",
                color: filter === key ? "#60a5fa" : "#6b7280",
                letterSpacing: "0.05em",
              }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Phases */}
      <div style={{ maxWidth: 780, margin: "0 auto", padding: "20px 24px 0" }}>
        {PHASES.map((phase) => {
          const { done, total, pct } = phaseProgress(phase);
          const isOpen = !!expanded[phase.id];
          const filtered = filterItems(phase.topics);
          const show = filter === "all" || filtered.length > 0;
          if (!show) return null;

          return (
            <div key={phase.id} className="phase-card" style={{
              marginBottom: 12,
              border: `1px solid #1e1e2e`,
              borderRadius: 10,
              overflow: "hidden",
              background: "#0f0f1a",
            }}>
              {/* Phase header */}
              <div className="phase-header" style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}
                onClick={() => setExpanded(e => ({ ...e, [phase.id]: !e[phase.id] }))}>
                <span className={`expand-btn ${isOpen ? "open" : ""}`} style={{ fontSize: 10, color: "#4b5563", width: 12 }}>▶</span>

                {/* Color dot */}
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: phase.accent, flexShrink: 0 }} />

                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 10, color: "#4b5563", letterSpacing: "0.15em" }}>{phase.label}</span>
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, fontWeight: 500, color: "#f1f5f9" }}>{phase.title}</span>
                    <span style={{ fontSize: 10, color: "#374151", letterSpacing: "0.05em" }}>{phase.weeks}</span>
                  </div>
                  <div style={{ marginTop: 6, background: "#1a1a2e", borderRadius: 2, height: 3, width: "100%", overflow: "hidden" }}>
                    <div className="progress-fill" style={{ height: "100%", width: `${pct}%`, background: phase.accent, borderRadius: 2 }} />
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: pct === 100 ? phase.accent : "#6b7280" }}>{pct}%</div>
                    <div style={{ fontSize: 10, color: "#374151" }}>{done}/{total}</div>
                  </div>
                  <button className="tick-all-btn" onClick={(e) => { e.stopPropagation(); toggleAll(phase.id, phase.topics); }}
                    style={{ fontSize: 10, padding: "3px 8px", border: `1px solid #2a2a3e`, borderRadius: 4, background: "transparent", color: "#4b5563", cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.05em" }}>
                    {phase.topics.every(i => checked[i.id]) ? "NONE" : "ALL"}
                  </button>
                </div>
              </div>

              {/* Topics */}
              {isOpen && filtered.length > 0 && (
                <div style={{ borderTop: "1px solid #1a1a2e" }}>
                  {filtered.map((item, idx) => {
                    const tag = getTag(item);
                    const isDone = !!checked[item.id];
                    return (
                      <div key={item.id} className={`topic-row ${isDone ? "done-row" : ""}`}
                        onClick={() => toggle(item.id)}
                        style={{
                          display: "flex", alignItems: "flex-start", gap: 12,
                          padding: "10px 16px 10px 40px",
                          borderBottom: idx < filtered.length - 1 ? "1px solid #12121e" : "none",
                          background: isDone ? "rgba(0,0,0,0.2)" : "transparent",
                        }}>
                        {/* Checkbox */}
                        <div className="check-box" style={{
                          width: 16, height: 16, borderRadius: 3, marginTop: 1,
                          border: `1.5px solid ${isDone ? phase.accent : "#2a2a3e"}`,
                          background: isDone ? phase.color : "transparent",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          {isDone && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                        </div>
                        {/* Text */}
                        <div style={{ flex: 1, display: "flex", alignItems: "flex-start", gap: 8, flexWrap: "wrap" }}>
                          <span style={{ fontSize: 13, color: isDone ? "#374151" : "#cbd5e1", textDecoration: isDone ? "line-through" : "none", lineHeight: 1.5 }}>
                            {item.text}
                          </span>
                          {tag && (
                            <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 3, background: tag.bg, color: tag.color, letterSpacing: "0.1em", fontWeight: 500, flexShrink: 0, marginTop: 2 }}>
                              {tag.label}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {isOpen && filtered.length === 0 && (
                <div style={{ padding: "16px 40px", fontSize: 12, color: "#374151", borderTop: "1px solid #1a1a2e" }}>
                  No items match the current filter.
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer legend */}
      <div style={{ maxWidth: 780, margin: "24px auto 0", padding: "0 24px" }}>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {Object.values(TAG_STYLES).map(({ bg, color, label }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#4b5563" }}>
              <span style={{ padding: "1px 6px", borderRadius: 3, background: bg, color, fontSize: 9, letterSpacing: "0.1em" }}>{label}</span>
              <span>{label === "PROJECT" ? "Build it" : label === "TEST" ? "Benchmark goal" : "Read the paper"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
