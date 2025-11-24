// ==========================================
// ComfyUI KSampler Guide - JavaScript
// ==========================================

// Comprehensive Samplers Database
const samplersData = [
    {
        name: "euler",
        displayName: "Euler",
        description: "Classic 1st-order explicit ODE solver. Fast and simple, great for quick drafts. Predicts noise and subtracts it deterministically.",
        type: "ODE",
        tags: ["converging", "fast"],
        bestSchedulers: ["normal"],
        recommendedSteps: "15-25",
        recommendedCFG: "7-9",
        strengths: [
            "Very fast computation",
            "Simple and reliable",
            "Great for quick drafts or when few steps are needed",
            "Deterministic - converges reliably as steps increase"
        ],
        weaknesses: [
            "Less accurate on fine details",
            "May require 20+ steps for full convergence",
            "Can leave residual noise or artifacts"
        ],
        usage: "Best for quick iterations, testing prompts, or when speed is more important than maximum quality. Works well as a baseline."
    },
    {
        name: "euler_ancestral",
        displayName: "Euler Ancestral (euler_a)",
        description: "Stochastic sampler that adds random noise at each step. Non-converging but produces creative, vivid results. Popular for artistic and anime styles.",
        type: "SDE",
        tags: ["ancestral", "quality"],
        bestSchedulers: ["exponential"],
        recommendedSteps: "15-30",
        recommendedCFG: "6-8",
        strengths: [
            "More creative and vivid results due to noise injection",
            "Often favored for artistic or anime styles",
            "Avoids overly 'clean' or sterile look",
            "Good texture variation"
        ],
        weaknesses: [
            "Non-convergent - images won't stabilize at high steps",
            "Quality can plateau or degrade with excessive steps",
            "Not ideal for exact reproducibility",
            "Fine details get washed by added noise"
        ],
        usage: "Excellent for artistic work where you want variation and character. Stop around 20-30 steps to avoid quality degradation."
    },
    {
        name: "euler_cfg",
        displayName: "Euler CFG++",
        description: "Enhanced Euler with CFG-weighted detail preservation. Maintains quality well with long prompts and higher CFG scales.",
        type: "ODE",
        tags: ["converging", "quality"],
        bestSchedulers: ["karras"],
        recommendedSteps: "20-30",
        recommendedCFG: "7-10",
        strengths: [
            "Maintains CFG-weighted detail exceptionally well",
            "Stable under long, complex prompts",
            "Better handling of high CFG scales",
            "Good for precise prompt adherence"
        ],
        weaknesses: [
            "Slightly slower than standard Euler",
            "Requires proper CFG setup to show benefits",
            "May be overkill for simple prompts"
        ],
        usage: "Use when working with complex prompts or when you need strong prompt adherence with higher CFG values."
    },
    {
        name: "heun",
        displayName: "Heun",
        description: "2nd-order Runge-Kutta method. Higher accuracy and faster convergence than Euler with ~2 fewer steps for same quality, but 2× slower per step.",
        type: "ODE",
        tags: ["converging", "quality"],
        bestSchedulers: ["karras", "normal"],
        recommendedSteps: "15-25",
        recommendedCFG: "7-8",
        strengths: [
            "Higher accuracy than Euler",
            "Faster convergence (~2 fewer steps for same quality)",
            "Produces cleaner details at lower step counts",
            "Deterministic and stable"
        ],
        weaknesses: [
            "~2× slower than Euler (double U-Net calls per step)",
            "Requires more VRAM",
            "Heun@30 steps ≈ Euler@15 steps in compute time"
        ],
        usage: "Good when quality is priority but you want fewer steps than Euler requires. Trading compute time for step count."
    },
    {
        name: "heunpp2",
        displayName: "Heun++2",
        description: "Improved Heun variant with better token weight transition handling. Excellent for intricate prompt details and complex scenes.",
        type: "ODE",
        tags: ["converging", "quality"],
        bestSchedulers: ["karras"],
        recommendedSteps: "18-28",
        recommendedCFG: "7-9",
        strengths: [
            "Cleaner transitions between token weight shifts",
            "Excellent for intricate prompt details",
            "Improved accuracy over standard Heun",
            "Good for complex multi-element compositions"
        ],
        weaknesses: [
            "Similar compute cost to Heun (2× per step)",
            "Benefits mainly visible in complex prompts",
            "Overkill for simple generations"
        ],
        usage: "Use for complex scenes with multiple subjects or when prompt has many weighted elements."
    },
    {
        name: "dpmpp_2m",
        displayName: "DPM++ 2M",
        description: "Industry gold standard. Second-order multistep solver with momentum correction. Widely regarded as best all-around sampler for balanced speed and quality.",
        type: "ODE",
        tags: ["converging", "quality", "recommended"],
        bestSchedulers: ["karras"],
        recommendedSteps: "20-30",
        recommendedCFG: "6-8",
        strengths: [
            "Industry standard - best all-around balance",
            "Converges quickly with sharp details",
            "Handles high CFG scales excellently",
            "Optimal speed/quality ratio",
            "Highly reliable across different models"
        ],
        weaknesses: [
            "Deterministic (no randomness)",
            "Can overshoot with aggressive schedulers",
            "May produce slightly high contrast with wrong schedule"
        ],
        usage: "Default recommendation for most use cases. Start here, then experiment if needed. The 'safe bet' for quality."
    },
    {
        name: "dpmpp_2m_sde",
        displayName: "DPM++ 2M SDE",
        description: "Stochastic variant of DPM++ 2M. Fantastic for photorealism with excellent shading, depth perception, and fine detail preservation.",
        type: "SDE",
        tags: ["quality", "recommended"],
        bestSchedulers: ["karras"],
        recommendedSteps: "25-35",
        recommendedCFG: "6-8",
        strengths: [
            "Fantastic for photorealistic generations",
            "Excellent shading and depth perception",
            "Very crisp, detailed images",
            "Handles fine textures extremely well",
            "Top choice for realism"
        ],
        weaknesses: [
            "Non-converging due to stochastic nature",
            "Image keeps changing beyond optimal steps",
            "Can introduce grain at very low steps",
            "Slightly slower than deterministic 2M"
        ],
        usage: "Best choice for photorealistic portraits, landscapes, and scenes requiring depth and detail. Stop around 30 steps."
    },
    {
        name: "dpmpp_2m_cfg_pp",
        displayName: "DPM++ 2M CFG++",
        description: "CFG-enhanced DPM++ 2M with parallel prompt conditioning. Excellent edge preservation and detail control for CFG-heavy workflows.",
        type: "ODE",
        tags: ["converging", "quality"],
        bestSchedulers: ["beta"],
        recommendedSteps: "25-35",
        recommendedCFG: "8-12",
        strengths: [
            "CFG-enhanced with parallel conditioning",
            "Excellent edge preservation",
            "Handles very high CFG scales gracefully",
            "Great detail control in complex prompts"
        ],
        weaknesses: [
            "Requires proper dual-CLIP setup to shine",
            "More complex to configure",
            "Overkill for standard workflows"
        ],
        usage: "Advanced use cases with high CFG or dual conditioning setups. Not needed for typical generation."
    },
    {
        name: "dpmpp_3m_sde",
        displayName: "DPM++ 3M SDE",
        description: "Third-order multistep SDE solver. Uses three past states for complex scene generation with rich gradients. Excellent for SDXL.",
        type: "SDE",
        tags: ["quality"],
        bestSchedulers: ["linear_quadratic"],
        recommendedSteps: "30-50",
        recommendedCFG: "6-8",
        strengths: [
            "Complex scene generation with rich gradients",
            "Can surpass 2M quality at high step counts",
            "Excellent for SDXL and high-resolution work",
            "Superior handling of multiple elements"
        ],
        weaknesses: [
            "Needs more steps to show benefits (30+)",
            "At low steps, 2M Karras often outperforms",
            "Computationally heavier",
            "Overkill for simple compositions"
        ],
        usage: "Use for complex SDXL scenes or when you want maximum quality at 40-50 steps. Not ideal for quick generation."
    },
    {
        name: "dpmpp_2s_ancestral",
        displayName: "DPM++ 2S Ancestral",
        description: "Two-stage solver with ancestral noise injection. One of the sharpest ancestral samplers, excellent for difficult textures.",
        type: "SDE",
        tags: ["ancestral", "quality"],
        bestSchedulers: ["karras"],
        recommendedSteps: "20-35",
        recommendedCFG: "7-9",
        strengths: [
            "Excellent detail and texture quality",
            "Often yields sharpest results among ancestral samplers",
            "Shines with Karras scheduling",
            "Great for high-fidelity detail locked at specific seed"
        ],
        weaknesses: [
            "Slow - 2 U-Net evaluations per step",
            "Non-convergent",
            "May produce 'flicker' with CFG/step changes",
            "Heavy computational cost"
        ],
        usage: "Best when you lock seed and steps for maximum quality. Excellent for hero images where compute time doesn't matter."
    },
    {
        name: "dpmpp_sde",
        displayName: "DPM++ SDE",
        description: "Treats reverse process as SDE with controlled noise injection. Very good for photorealistic effects with crisp details at 15-20 steps.",
        type: "SDE",
        tags: ["quality"],
        bestSchedulers: ["karras"],
        recommendedSteps: "15-25",
        recommendedCFG: "6-8",
        strengths: [
            "Very good for photorealistic effects",
            "Crisp, detailed images with enough steps",
            "Excels with small step sizes",
            "Known for high-quality samples in 15-20 steps"
        ],
        weaknesses: [
            "Non-converging - image keeps changing",
            "Can fluctuate significantly as steps change",
            "May introduce grain at very low steps",
            "Requires appropriate schedule for stability"
        ],
        usage: "Powerful for realism at moderate step counts. Keep steps in the 15-25 range for optimal results."
    },
    {
        name: "dpmpp_sde_gpu",
        displayName: "DPM++ SDE GPU",
        description: "GPU-optimized variant of DPM++ SDE. Faster parallel computation on graphics processors while maintaining quality.",
        type: "SDE",
        tags: ["quality", "fast"],
        bestSchedulers: ["karras"],
        recommendedSteps: "15-25",
        recommendedCFG: "6-8",
        strengths: [
            "GPU-optimized for faster computation",
            "Efficient parallel processing",
            "Significantly faster than CPU version",
            "Same quality as regular DPM++ SDE"
        ],
        weaknesses: [
            "Same non-convergence as regular SDE",
            "Can overshoot with high noise schedulers",
            "GPU-specific implementation may vary"
        ],
        usage: "Use instead of dpmpp_sde when available for speed benefits. Same recommendations apply."
    },
    {
        name: "dpmpp_3m_sde_gpu",
        displayName: "DPM++ 3M SDE GPU",
        description: "GPU-optimized third-order SDE solver. Faster computation for complex scenes without sacrificing quality.",
        type: "SDE",
        tags: ["quality", "fast"],
        bestSchedulers: ["linear_quadratic"],
        recommendedSteps: "30-50",
        recommendedCFG: "6-8",
        strengths: [
            "GPU-optimized for faster processing",
            "Same quality benefits as 3M SDE",
            "Better performance on complex scenes",
            "Efficient resource usage"
        ],
        weaknesses: [
            "Still needs higher step counts",
            "GPU-specific optimizations may vary",
            "Computationally intensive even with optimization"
        ],
        usage: "Use for complex SDXL work when you have good GPU and want to save time."
    },
    {
        name: "ddim",
        displayName: "DDIM",
        description: "Denoising Diffusion Implicit Models. First-order deterministic sampler, very stable. Enables latent interpolation and reproducible results.",
        type: "ODE",
        tags: ["converging"],
        bestSchedulers: ["ddim_uniform", "normal"],
        recommendedSteps: "20-50",
        recommendedCFG: "7-9",
        strengths: [
            "Very stable and consistent",
            "Preserves image consistency excellently",
            "Enables latent interpolation",
            "Perfect reproducibility with same seed",
            "Good for deterministic workflows"
        ],
        weaknesses: [
            "Lower diversity - no stochasticity",
            "Images can look blurry or smooth",
            "Not as sharp as modern solvers",
            "Considered somewhat outdated"
        ],
        usage: "Use when you need exact reproducibility or for latent space interpolation workflows. Legacy option."
    },
    {
        name: "ddpm",
        displayName: "DDPM",
        description: "Original Denoising Diffusion Probabilistic Model. Legacy sampler, mostly replaced by faster alternatives. Historical reference.",
        type: "SDE",
        tags: [],
        bestSchedulers: ["normal"],
        recommendedSteps: "50-1000",
        recommendedCFG: "7-9",
        strengths: [
            "Original diffusion method",
            "Theoretically sound",
            "Good for understanding diffusion basics"
        ],
        weaknesses: [
            "Extremely slow - requires 50-1000 steps",
            "Completely superseded by modern samplers",
            "No practical advantage",
            "Legacy/historical only"
        ],
        usage: "Not recommended for practical use. Included for completeness and historical reference only."
    },
    {
        name: "lms",
        displayName: "LMS (Linear Multistep)",
        description: "Linear multistep deterministic solver from original Stable Diffusion. Uses history of previous steps. Largely superseded by DPM++ solvers.",
        type: "ODE",
        tags: ["converging"],
        bestSchedulers: ["normal", "karras"],
        recommendedSteps: "20-30",
        recommendedCFG: "7-9",
        strengths: [
            "Faster convergence than Euler by reusing past gradients",
            "Good stability and structure maintenance",
            "Less flicker in animations",
            "Deterministic"
        ],
        weaknesses: [
            "Can struggle with certain schedules (Karras)",
            "May produce oversharpened outputs",
            "Considered old-school and outdated",
            "Largely superseded by DPM++ solvers"
        ],
        usage: "Legacy option. Use DPM++ 2M instead for better results in almost all cases."
    },
    {
        name: "uni_pc",
        displayName: "UniPC",
        description: "Unified Predictor-Corrector sampler. Extremely fast convergence with 5-10 steps. Adaptively switches between prediction and correction.",
        type: "ODE",
        tags: ["converging", "fast", "recommended"],
        bestSchedulers: ["kl_optimal"],
        recommendedSteps: "5-15",
        recommendedCFG: "7-9",
        strengths: [
            "Extremely fast convergence",
            "Near-optimal quality with very low steps (5-10)",
            "Adopted by Stability AI for SDXL",
            "Handles strong CFG without divergence",
            "Deterministic and robust"
        ],
        weaknesses: [
            "Slightly slower per step (predictor+corrector)",
            "Less intuitive to tune",
            "May require specific step size sequences",
            "Benefits diminish at high step counts"
        ],
        usage: "Excellent for quick generation when you need quality with minimal steps. Top choice for low-step scenarios (5-10 steps)."
    },
    {
        name: "uni_pc_bh2",
        displayName: "UniPC BH2",
        description: "UniPC with 2nd-order correction. Enhanced accuracy with slightly more computation per step.",
        type: "ODE",
        tags: ["converging", "quality"],
        bestSchedulers: ["kl_optimal"],
        recommendedSteps: "8-15",
        recommendedCFG: "7-9",
        strengths: [
            "Higher accuracy than standard UniPC",
            "Better quality at same step count",
            "Still relatively fast convergence",
            "Good for moderate step counts"
        ],
        weaknesses: [
            "Slower than standard UniPC",
            "Doubles computation in correction phase",
            "May be overkill for very low steps"
        ],
        usage: "Use when you want better quality than UniPC but still in the 10-15 step range."
    },
    {
        name: "lcm",
        displayName: "LCM (Latent Consistency)",
        description: "Specialized one-step to few-step sampler. Requires LCM-trained model or LoRA. Incredibly fast (~10× faster) for real-time applications.",
        type: "Special",
        tags: ["fast"],
        bestSchedulers: ["sgm_uniform"],
        recommendedSteps: "4-8",
        recommendedCFG: "1-2",
        strengths: [
            "Incredibly fast - 1-4 step generation",
            "~10× faster sampling speed",
            "Great for animation and real-time apps",
            "Enables interactive generation"
        ],
        weaknesses: [
            "Requires dedicated LCM model or LoRA",
            "Quality lower than standard SD",
            "Images may appear smoother or less detailed",
            "Style may differ from base model",
            "Must use LCM sampler with LCM weights"
        ],
        usage: "Only use with LCM models/LoRAs. Perfect for rapid iteration, animation, or real-time generation."
    },
    {
        name: "ipndm",
        displayName: "IPNDM (Improved PNDM)",
        description: "4th-order Adams-Bashforth method for diffusion. Can converge in fewer steps at high step counts, somewhat experimental.",
        type: "ODE",
        tags: ["converging"],
        bestSchedulers: ["ddim_uniform"],
        recommendedSteps: "30-50",
        recommendedCFG: "7-9",
        strengths: [
            "4th-order method - theoretically faster convergence",
            "Can handle complex scenes with less noise",
            "May produce more vibrant results at high steps (50+)",
            "Good for high-quality final renders"
        ],
        weaknesses: [
            "Marginal gains at low steps (10-20)",
            "Computationally heavier (4 evaluations per step)",
            "Can perform worse than 2M at low steps",
            "Somewhat experimental"
        ],
        usage: "Use for high-quality final renders at 40-50+ steps. Not ideal for quick generation."
    },
    {
        name: "ipndm_v",
        displayName: "IPNDM_V (Variable)",
        description: "Variable step size variant of IPNDM. Adaptive stepping for potentially better efficiency.",
        type: "ODE",
        tags: ["converging"],
        bestSchedulers: ["ddim_uniform"],
        recommendedSteps: "30-50",
        recommendedCFG: "7-9",
        strengths: [
            "Adaptive step sizing",
            "Potentially more efficient than fixed IPNDM",
            "Same high-order benefits"
        ],
        weaknesses: [
            "More experimental than fixed version",
            "In testing, fixed IPNDM often performed better",
            "Complex behavior to predict"
        ],
        usage: "Experimental. Fixed ipndm generally works better in practice."
    },
    {
        name: "deis",
        displayName: "DEIS",
        description: "Fast Sampling with Exponential Integrator. High-fidelity samples in as low as 10 steps. Preserves colors and contrast at low step counts.",
        type: "ODE",
        tags: ["converging", "fast"],
        bestSchedulers: ["simple"],
        recommendedSteps: "10-20",
        recommendedCFG: "7-9",
        strengths: [
            "High-fidelity samples in ~10 steps",
            "Outperforms DDIM at low steps",
            "Preserves colors and contrast better",
            "Good for quick quality drafts"
        ],
        weaknesses: [
            "Requires appropriate scheduler",
            "Poor schedule can cause oversaturation",
            "Advantage diminishes at high steps (50+)",
            "Sensitive to scheduler choice"
        ],
        usage: "Go-to for quick drafts when you want better quality than Euler but fewer steps than DPM++ needs."
    },
    {
        name: "dpm_fast",
        displayName: "DPM Fast",
        description: "Fast DPM variant for quick sampling. Utility sampler, not optimal for quality-first workflows.",
        type: "ODE",
        tags: ["fast"],
        bestSchedulers: ["normal"],
        recommendedSteps: "10-20",
        recommendedCFG: "7-9",
        strengths: [
            "Quick computation",
            "Simple implementation"
        ],
        weaknesses: [
            "Lower quality than modern DPM++ variants",
            "Legacy/utility sampler",
            "Not recommended for quality work"
        ],
        usage: "Legacy option. Use uni_pc or deis for better fast sampling."
    },
    {
        name: "dpm_adaptive",
        displayName: "DPM Adaptive",
        description: "Adaptive step size DPM solver. Adjusts steps automatically based on error. Experimental and unpredictable.",
        type: "ODE",
        tags: [],
        bestSchedulers: ["normal"],
        recommendedSteps: "Variable",
        recommendedCFG: "7-9",
        strengths: [
            "Adaptive step sizing",
            "Can optimize computation automatically"
        ],
        weaknesses: [
            "Unpredictable behavior",
            "Difficult to control",
            "Legacy/experimental",
            "Not recommended for production"
        ],
        usage: "Not recommended. Use fixed-step samplers for predictable results."
    },
    {
        name: "res_multistep",
        displayName: "RES Multistep (Restart)",
        description: "Custom sampler with momentum restart concept. Can yield sharper images with momentum buffer. Good for animations.",
        type: "ODE",
        tags: ["converging"],
        bestSchedulers: ["karras"],
        recommendedSteps: "20-30",
        recommendedCFG: "7-9",
        strengths: [
            "Sharper, more detailed images at same step count",
            "Momentum reuse from previous steps",
            "Effective for high-frequency details",
            "Works well for animations and sequential inference"
        ],
        weaknesses: [
            "Somewhat experimental",
            "Can overshoot and cause artifacts",
            "Not standardized from literature",
            "May produce speckle if momentum too strong"
        ],
        usage: "Good for animations or when pushing for very few steps. Experimental but promising."
    },
    {
        name: "gradient_estimation_cfg_pp",
        displayName: "Gradient Estimation CFG++",
        description: "Gradient-based estimation with CFG enhancement. Smooth transitions and precise edge definition for CFG-heavy workflows.",
        type: "ODE",
        tags: ["converging", "quality"],
        bestSchedulers: ["beta"],
        recommendedSteps: "25-35",
        recommendedCFG: "8-12",
        strengths: [
            "Smooth transitions",
            "Precise edge definition",
            "Excellent for CFG-heavy workflows",
            "Good gradient estimation"
        ],
        weaknesses: [
            "Complex to configure",
            "Requires proper setup",
            "Niche use case",
            "May be overkill for standard work"
        ],
        usage: "Advanced use for CFG-intensive workflows with high guidance scales."
    },
    {
        name: "er_sde",
        displayName: "ER SDE",
        description: "Enhanced SDE solver. Best used for SDXL variants and 3D-looking renders with strong depth.",
        type: "SDE",
        tags: ["quality"],
        bestSchedulers: ["exponential"],
        recommendedSteps: "25-35",
        recommendedCFG: "6-8",
        strengths: [
            "Excellent for SDXL variants",
            "Strong 3D-looking renders",
            "Good depth perception",
            "Enhanced SDE formulation"
        ],
        weaknesses: [
            "Specific use case (SDXL, 3D renders)",
            "Non-converging SDE behavior",
            "May not excel in all scenarios"
        ],
        usage: "Use for SDXL when you want strong 3D appearance and depth in renders."
    },
    {
        name: "euler_cfg_pp",
        displayName: "Euler CFG++",
        description: "Enhanced Euler with parallel prompt processing and CFG improvements. Better handling of complex prompts.",
        type: "ODE",
        tags: ["converging", "quality"],
        bestSchedulers: ["karras", "beta"],
        recommendedSteps: "20-30",
        recommendedCFG: "7-10",
        strengths: [
            "Enhanced CFG handling",
            "Better with complex prompts",
            "Parallel prompt processing",
            "Improved stability"
        ],
        weaknesses: [
            "Slightly slower than standard Euler",
            "Requires proper setup for benefits"
        ],
        usage: "Use for complex prompts requiring precise CFG control."
    },
    {
        name: "euler_ancestral_cfg_pp",
        displayName: "Euler Ancestral CFG++",
        description: "Ancestral Euler with CFG++ enhancements. Combines creativity of ancestral with better prompt adherence.",
        type: "SDE",
        tags: ["ancestral", "quality"],
        bestSchedulers: ["exponential", "beta"],
        recommendedSteps: "20-30",
        recommendedCFG: "7-10",
        strengths: [
            "Creative ancestral variation",
            "Enhanced CFG control",
            "Good for artistic styles",
            "Better prompt adherence than standard ancestral"
        ],
        weaknesses: [
            "Non-converging",
            "Can degrade at high steps"
        ],
        usage: "Best for artistic work requiring strong prompt adherence with variation."
    },
    {
        name: "dpm_2",
        displayName: "DPM 2",
        description: "Second-order DPM solver. More accurate than first-order methods but slower per step.",
        type: "ODE",
        tags: ["converging"],
        bestSchedulers: ["karras", "normal"],
        recommendedSteps: "20-30",
        recommendedCFG: "7-9",
        strengths: [
            "More accurate than first-order",
            "Good convergence properties",
            "Preserves fine structures"
        ],
        weaknesses: [
            "2× compute per step",
            "Largely superseded by DPM++ variants"
        ],
        usage: "Legacy option. Use DPM++ 2M for better performance."
    },
    {
        name: "dpm_2_ancestral",
        displayName: "DPM 2 Ancestral",
        description: "Ancestral variant of DPM 2. Adds noise at each step for variation.",
        type: "SDE",
        tags: ["ancestral"],
        bestSchedulers: ["karras", "exponential"],
        recommendedSteps: "20-30",
        recommendedCFG: "7-9",
        strengths: [
            "Extra texture and variation",
            "Second-order accuracy",
            "Good detail preservation"
        ],
        weaknesses: [
            "Non-converging",
            "2× compute per step",
            "Overshadowed by DPM++ variants"
        ],
        usage: "Legacy ancestral option. Consider dpmpp_2s_ancestral instead."
    },
    {
        name: "dpmpp_2s_ancestral_cfg_pp",
        displayName: "DPM++ 2S Ancestral CFG++",
        description: "Enhanced version of 2S Ancestral with improved CFG handling. Excellent detail with better prompt control.",
        type: "SDE",
        tags: ["ancestral", "quality"],
        bestSchedulers: ["karras", "beta"],
        recommendedSteps: "20-35",
        recommendedCFG: "8-12",
        strengths: [
            "Superior CFG handling",
            "Excellent texture detail",
            "Better prompt adherence",
            "High-quality ancestral variant"
        ],
        weaknesses: [
            "Slow - 2 U-Net evals per step",
            "Non-converging",
            "Complex to configure optimally"
        ],
        usage: "Use for maximum quality ancestral sampling with strong CFG needs."
    },
    {
        name: "dpmpp_2m_sde_heun",
        displayName: "DPM++ 2M SDE Heun",
        description: "Combines 2M SDE with Heun correction. Enhanced accuracy with stochastic variation.",
        type: "SDE",
        tags: ["quality"],
        bestSchedulers: ["karras"],
        recommendedSteps: "25-35",
        recommendedCFG: "6-8",
        strengths: [
            "Superior accuracy",
            "Excellent for photorealism",
            "Heun correction improves quality",
            "Good detail preservation"
        ],
        weaknesses: [
            "Slower - double computation",
            "Non-converging SDE behavior",
            "Higher VRAM usage"
        ],
        usage: "Use when you want maximum quality photorealism and can afford the compute cost."
    },
    {
        name: "res_multistep_cfg_pp",
        displayName: "RES Multistep CFG++",
        description: "Restart sampler with CFG++ enhancements. Momentum with better prompt control.",
        type: "ODE",
        tags: ["converging"],
        bestSchedulers: ["karras", "beta"],
        recommendedSteps: "20-30",
        recommendedCFG: "8-12",
        strengths: [
            "Enhanced CFG handling",
            "Momentum benefits",
            "Sharp details",
            "Good for complex prompts"
        ],
        weaknesses: [
            "Experimental",
            "May overshoot",
            "Requires tuning"
        ],
        usage: "Advanced option for CFG-heavy workflows with momentum benefits."
    },
    {
        name: "res_multistep_ancestral",
        displayName: "RES Multistep Ancestral",
        description: "Restart sampler with ancestral noise injection. Combines momentum with variation.",
        type: "SDE",
        tags: ["ancestral"],
        bestSchedulers: ["karras", "exponential"],
        recommendedSteps: "20-30",
        recommendedCFG: "7-9",
        strengths: [
            "Momentum with variation",
            "Sharp, detailed output",
            "Good for animations",
            "Creative results"
        ],
        weaknesses: [
            "Experimental",
            "Non-converging",
            "Can produce artifacts"
        ],
        usage: "Experimental option for animations or when seeking creative variation with sharpness."
    },
    {
        name: "res_multistep_ancestral_cfg_pp",
        displayName: "RES Multistep Ancestral CFG++",
        description: "Full-featured RES with ancestral noise and CFG++ enhancements.",
        type: "SDE",
        tags: ["ancestral", "quality"],
        bestSchedulers: ["karras", "beta"],
        recommendedSteps: "20-35",
        recommendedCFG: "8-12",
        strengths: [
            "Combined benefits of all enhancements",
            "Excellent prompt control",
            "Sharp ancestral details",
            "Good for complex scenes"
        ],
        weaknesses: [
            "Very experimental",
            "Non-converging",
            "Complex to optimize",
            "May be overkill"
        ],
        usage: "Advanced experimental option. Only use if you understand all components."
    },
    {
        name: "gradient_estimation",
        displayName: "Gradient Estimation",
        description: "Gradient-based sampling method. Estimates gradients for smoother transitions.",
        type: "ODE",
        tags: ["converging"],
        bestSchedulers: ["normal", "karras"],
        recommendedSteps: "25-35",
        recommendedCFG: "7-9",
        strengths: [
            "Smooth transitions",
            "Good gradient estimation",
            "Can handle complex scenes"
        ],
        weaknesses: [
            "Slower computation",
            "May be overkill for simple images",
            "Less commonly used"
        ],
        usage: "Experimental method for smooth gradient-heavy images."
    },
    {
        name: "seeds_2",
        displayName: "SEEDS 2",
        description: "Stochastic sampler from SEEDS paper. Experimental 2-step variant.",
        type: "SDE",
        tags: [],
        bestSchedulers: ["simple", "normal"],
        recommendedSteps: "5-15",
        recommendedCFG: "3-5",
        strengths: [
            "Very fast - few steps needed",
            "Experimental approach",
            "Can produce interesting results"
        ],
        weaknesses: [
            "Experimental and unpredictable",
            "Lower quality than established samplers",
            "Limited documentation",
            "May produce artifacts"
        ],
        usage: "Experimental. Not recommended for production. Research/testing only."
    },
    {
        name: "seeds_3",
        displayName: "SEEDS 3",
        description: "Three-step variant of SEEDS sampler. More iterations than SEEDS 2.",
        type: "SDE",
        tags: [],
        bestSchedulers: ["simple", "normal"],
        recommendedSteps: "5-20",
        recommendedCFG: "3-5",
        strengths: [
            "Faster than traditional samplers",
            "Experimental approach",
            "May improve over SEEDS 2"
        ],
        weaknesses: [
            "Experimental",
            "Quality not competitive with DPM++",
            "Limited use cases",
            "Unpredictable behavior"
        ],
        usage: "Experimental. Research purposes. Not recommended for quality work."
    },
    {
        name: "sa_solver_pece",
        displayName: "SA Solver PECE",
        description: "Predictor-Evaluator-Corrector-Evaluator solver. Advanced multi-stage sampling.",
        type: "ODE",
        tags: ["converging"],
        bestSchedulers: ["karras", "kl_optimal"],
        recommendedSteps: "15-25",
        recommendedCFG: "7-9",
        strengths: [
            "Multi-stage refinement",
            "Can achieve good quality with fewer steps",
            "Predictor-corrector benefits",
            "Adaptive approach"
        ],
        weaknesses: [
            "Slower per step (multiple evaluations)",
            "Less tested than DPM++",
            "More complex behavior",
            "May be overkill"
        ],
        usage: "Advanced option for those seeking predictor-corrector benefits. Experimental but promising."
    }
];

// Comprehensive Schedulers Database
const schedulersData = [
    {
        name: "normal",
        displayName: "Normal (Linear)",
        description: "Default noise schedule from original DDPM. Linear increase in β over steps, resulting in linear decrease in noise variance.",
        characteristics: [
            "Simple and broadly compatible",
            "Even distribution of denoising work",
            "Stable across all samplers",
            "Not optimally efficient"
        ],
        usage: "Safe default, especially for deterministic samplers. Predictable behavior."
    },
    {
        name: "karras",
        displayName: "Karras",
        description: "Sigmoid-like distribution with smaller steps at end, larger steps early. Significantly improves quality at low step counts.",
        characteristics: [
            "Spends more steps on low-noise (detail) phase",
            "Preserves details and reduces artifacts",
            "Cleaner, sharper results",
            "Best choice for most converging samplers"
        ],
        usage: "Highly recommended for quality. Works excellently with DPM++, Heun, and most deterministic samplers."
    },
    {
        name: "exponential",
        displayName: "Exponential",
        description: "Geometric spacing of noise values. Early steps remove little noise, later steps remove much. Clean backgrounds and smooth gradients.",
        characteristics: [
            "Clean backgrounds and uniform areas",
            "Smooth gradient transitions",
            "May lose fine details in final steps",
            "Good for landscapes and architectural scenes"
        ],
        usage: "Use for clean backgrounds or when Karras yields too much micro-detail. Pairs well with 2M/3M to soften."
    },
    {
        name: "simple",
        displayName: "Simple (Uniform)",
        description: "Uniform step spacing in diffusion time t. Approximately quadratic noise fall-off.",
        characteristics: [
            "Straightforward and reliable",
            "Broadly compatible",
            "Useful as baseline for testing",
            "Not particularly optimized"
        ],
        usage: "Good baseline for testing sampler implementations without schedule bias."
    },
    {
        name: "sgm_uniform",
        displayName: "SGM Uniform",
        description: "Uniform spacing in scaled sigma or SNR terms. Maintains roughly constant SNR per step.",
        characteristics: [
            "Uniform SNR discretization",
            "Potentially useful for PC mechanisms",
            "Can stabilize corrector steps",
            "May benefit consistency models"
        ],
        usage: "Best with UniPC, IPNDM, or consistency/distillation models. Optimal for LCM."
    },
    {
        name: "ddim_uniform",
        displayName: "DDIM Uniform",
        description: "Even spacing in alpha domain used by DDIM. Ensures DDIM outputs match other implementations.",
        characteristics: [
            "Matches DDIM training trajectory",
            "Ensures reproducibility across UIs",
            "Conceptually simple",
            "Mainly for compatibility"
        ],
        usage: "Use with DDIM sampler for exact reproducibility with other implementations (A1111, etc)."
    },
    {
        name: "beta",
        displayName: "Beta",
        description: "Parameterized by α and β exponents. Beta_1_1 results in pure linear schedule in noise and time space.",
        characteristics: [
            "Linear schedule in noise space",
            "Configurable with exponents",
            "From Karras et al. appendix",
            "Works well with CFG++ samplers"
        ],
        usage: "Recommended for CFG++ samplers (dpmpp_2m_cfg_pp, gradient_estimation_cfg_pp)."
    },
    {
        name: "linear_quadratic",
        displayName: "Linear Quadratic",
        description: "Hybrid scheduling approach balancing linear and quadratic spacing. Excellent for complex scenes with rich gradients.",
        characteristics: [
            "Hybrid linear-quadratic distribution",
            "Excellent for complex scenes",
            "Rich gradient handling",
            "Optimized for SDXL"
        ],
        usage: "Best with dpmpp_3m_sde for complex SDXL scenes. Handles multi-element compositions well."
    },
    {
        name: "kl_optimal",
        displayName: "KL Optimal",
        description: "Optimized schedule based on KL divergence minimization. Adaptive and smart, excels at high-resolution and SDXL.",
        characteristics: [
            "KL divergence optimized",
            "Adaptive scheduling",
            "Excellent for high-resolution",
            "Smart distribution of steps"
        ],
        usage: "Optimal for UniPC sampler. Excellent for SDXL and high-resolution workflows."
    }
];

// State Management
let currentFilter = 'all';
let searchTerm = '';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const filterPills = document.querySelectorAll('.filter-pill');
const samplersGrid = document.getElementById('samplersGrid');
const schedulersGrid = document.getElementById('schedulersGrid');
const samplerCount = document.getElementById('samplerCount');
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const modalContent = document.getElementById('modalContent');

// Initialize
function init() {
    console.log('=== ComfyUI KSampler Guide Initializing ===');
    console.log(`Loaded ${samplersData.length} samplers`);
    console.log(`Loaded ${schedulersData.length} schedulers`);
    
    renderSamplers();
    renderSchedulers();
    attachEventListeners();
    
    console.log('=== Initialization Complete ===');
}

// Render Samplers
function renderSamplers() {
    const filteredSamplers = filterSamplers();
    
    console.log(`Rendering ${filteredSamplers.length} samplers out of ${samplersData.length} total`);
    
    // Update count
    samplerCount.textContent = `${filteredSamplers.length} samplers available (${samplersData.length} total)`;
    
    // Clear grid (remove loading indicator too)
    samplersGrid.innerHTML = '';
    
    // If no samplers match filter
    if (filteredSamplers.length === 0) {
        samplersGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--neutral-400);">No samplers match your search/filter. Try adjusting your criteria.</div>';
        return;
    }
    
    // Render cards
    filteredSamplers.forEach(sampler => {
        const card = createSamplerCard(sampler);
        samplersGrid.appendChild(card);
    });
    
    console.log(`Successfully rendered ${filteredSamplers.length} sampler cards`);
}

// Create Sampler Card
function createSamplerCard(sampler) {
    const card = document.createElement('div');
    card.className = 'sampler-card';
    card.onclick = () => openModal(sampler);
    
    const tagsHTML = sampler.tags.map(tag => 
        `<span class="tag ${tag}">${tag}</span>`
    ).join('');
    
    const schedulersHTML = sampler.bestSchedulers.map(scheduler => 
        `<span class="scheduler-badge-small">${scheduler}</span>`
    ).join('');
    
    card.innerHTML = `
        <div class="sampler-header">
            <h3 class="sampler-title">${sampler.name}</h3>
            <div class="tags">${tagsHTML}</div>
        </div>
        <p class="sampler-description">${sampler.description}</p>
        <div class="sampler-divider"></div>
        <div class="recommended-schedulers">
            <h4>Best Schedulers</h4>
            <div class="scheduler-list">${schedulersHTML}</div>
        </div>
    `;
    
    return card;
}

// Filter Samplers
function filterSamplers() {
    let filtered = samplersData;
    
    // Apply tag filter
    if (currentFilter !== 'all') {
        filtered = filtered.filter(sampler => 
            sampler.tags.includes(currentFilter)
        );
    }
    
    // Apply search
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(sampler => 
            sampler.name.toLowerCase().includes(term) ||
            sampler.displayName.toLowerCase().includes(term) ||
            sampler.description.toLowerCase().includes(term)
        );
    }
    
    return filtered;
}

// Open Modal
function openModal(sampler) {
    const strengthsHTML = sampler.strengths.map(s => `<li>${s}</li>`).join('');
    const weaknessesHTML = sampler.weaknesses.map(w => `<li>${w}</li>`).join('');
    const schedulersHTML = sampler.bestSchedulers.map(sched => 
        `<span class="scheduler-badge-large">${sched}</span>`
    ).join('');
    
    modalContent.innerHTML = `
        <div class="modal-header">
            <h2 class="modal-title">${sampler.name}</h2>
            <div class="tags">
                ${sampler.tags.map(tag => `<span class="tag ${tag}">${tag}</span>`).join('')}
            </div>
        </div>
        <div class="modal-body">
            <div class="modal-main">
                <div class="modal-section">
                    <h3>Description</h3>
                    <p>${sampler.description}</p>
                </div>
                
                <div class="modal-section">
                    <h3>Strengths</h3>
                    <ul>${strengthsHTML}</ul>
                </div>
                
                <div class="modal-section weaknesses">
                    <h3>Weaknesses</h3>
                    <ul>${weaknessesHTML}</ul>
                </div>
                
                <div class="modal-section">
                    <h3>Usage Recommendations</h3>
                    <p>${sampler.usage}</p>
                </div>
            </div>
            
            <div class="modal-sidebar">
                <div class="settings-panel">
                    <h3>Recommended Settings</h3>
                    <div class="settings-row">
                        <span class="settings-label">Steps</span>
                        <span class="settings-value">${sampler.recommendedSteps}</span>
                    </div>
                    <div class="settings-row">
                        <span class="settings-label">CFG Scale</span>
                        <span class="settings-value">${sampler.recommendedCFG}</span>
                    </div>
                    <div class="settings-row">
                        <span class="settings-label">Type</span>
                        <span class="settings-value">${sampler.type}</span>
                    </div>
                </div>
                
                <div class="modal-section">
                    <h3>Best Schedulers</h3>
                    <div class="scheduler-badges-modal">
                        ${schedulersHTML}
                    </div>
                </div>
                
                ${sampler.tags.includes('ancestral') ? `
                    <div class="compatibility-note">
                        <p><strong>⚠ Ancestral Sampler:</strong> Non-converging. Don't expect quality to improve indefinitely with more steps. Stop around recommended range.</p>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close Modal
function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Render Schedulers
function renderSchedulers() {
    schedulersGrid.innerHTML = '';
    
    schedulersData.forEach(scheduler => {
        const card = document.createElement('div');
        card.className = 'scheduler-card';
        
        const charsHTML = scheduler.characteristics.map(char => 
            `<li>${char}</li>`
        ).join('');
        
        card.innerHTML = `
            <h3>${scheduler.displayName}</h3>
            <p>${scheduler.description}</p>
            <div class="scheduler-characteristics">
                <ul>${charsHTML}</ul>
            </div>
            <div class="scheduler-divider" style="height: 1px; background: var(--neutral-800); margin: 12px 0;"></div>
            <p style="color: var(--neutral-400); font-size: 13px; margin-top: 8px;"><strong>Best Use:</strong> ${scheduler.usage}</p>
        `;
        
        schedulersGrid.appendChild(card);
    });
}

// Event Listeners
function attachEventListeners() {
    // Search
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        renderSamplers();
    });
    
    // Filter Pills
    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            // Update active state
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            
            // Update filter
            currentFilter = pill.dataset.filter;
            renderSamplers();
        });
    });
    
    // Modal Close
    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            closeModal();
        }
    });
    
    // Keyboard shortcut for modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            closeModal();
        }
    });
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
