// InterviewAce AI - Copilot Telemetry Engine

class CopilotEngine {
  constructor() {
    this.fillerWords = ["um", "uh", "like", "basically", "actually", "literally", "so", "honestly", "you know", "mean", "i think"];
    this.reset();
  }

  reset() {
    this.wordCount = 0;
    this.startTime = null;
    this.textHistory = "";
    this.fillerWordCounts = {};
    this.fillerWords.forEach(w => this.fillerWordCounts[w] = 0);
    this.currentWPM = 0;
    this.confidenceScore = 75; // Initial average confidence
    this.speakingPaceText = "Ready";
    this.liveSuggestions = ["Start speaking to receive live pacing and filler word suggestions."];
  }

  startSession() {
    this.reset();
    this.startTime = Date.now();
  }

  // Analyzes new spoken/typed text stream and updates telemetry
  analyzeText(text) {
    if (!this.startTime) this.startTime = Date.now();
    this.textHistory = text.trim();
    
    // Split into words
    const words = this.textHistory.toLowerCase().split(/\s+/).filter(w => w.length > 0);
    this.wordCount = words.length;

    // Calculate elapsed minutes
    const elapsedMinutes = (Date.now() - this.startTime) / 1000 / 60;
    
    if (elapsedMinutes > 0.05) {
      this.currentWPM = Math.round(this.wordCount / elapsedMinutes);
    } else {
      // Estimate based on current count
      this.currentWPM = Math.round(this.wordCount * 12); // multiplier for first few seconds
    }

    // Cap excessive spikes
    if (this.currentWPM > 250) this.currentWPM = 180;

    // Reset filler counts and recount
    this.fillerWords.forEach(w => this.fillerWordCounts[w] = 0);
    let totalFillers = 0;

    // Search for multi-word or single-word fillers
    const textLower = this.textHistory.toLowerCase();
    this.fillerWords.forEach(filler => {
      const regex = new RegExp(`\\b${filler}\\b`, 'gi');
      const matches = textLower.match(regex);
      if (matches) {
        this.fillerWordCounts[filler] = matches.length;
        totalFillers += matches.length;
      }
    });

    // Determine speaking pace feedback
    if (this.currentWPM === 0) {
      this.speakingPaceText = "Ready";
    } else if (this.currentWPM < 110) {
      this.speakingPaceText = "Slow Pacing";
    } else if (this.currentWPM >= 110 && this.currentWPM <= 160) {
      this.speakingPaceText = "Optimal Pacing";
    } else {
      this.speakingPaceText = "Fast Pacing";
    }

    // Dynamic confidence score calculation
    // Base 80, reduced by filler word density and poor pacing
    let fillerPenalty = totalFillers * 3;
    let pacingPenalty = 0;
    if (this.currentWPM > 160) pacingPenalty = (this.currentWPM - 160) / 2;
    if (this.currentWPM > 0 && this.currentWPM < 110) pacingPenalty = (110 - this.currentWPM) / 2;

    this.confidenceScore = Math.max(35, Math.min(98, Math.round(85 - fillerPenalty - pacingPenalty)));

    // Generate live suggestions
    this.liveSuggestions = [];
    if (this.currentWPM > 165) {
      this.liveSuggestions.push("⚠️ Speaking too quickly. Take a deep breath and pause between key sentences.");
    } else if (this.currentWPM > 0 && this.currentWPM < 100) {
      this.liveSuggestions.push("⚠️ Speaking slowly. Try to express your thoughts with more continuity.");
    } else if (this.currentWPM > 0) {
      this.liveSuggestions.push("✅ Excellent speaking pace. Keep it up!");
    }

    if (totalFillers > 2) {
      const topFiller = Object.keys(this.fillerWordCounts).reduce((a, b) => this.fillerWordCounts[a] > this.fillerWordCounts[b] ? a : b);
      this.liveSuggestions.push(`⚠️ Heavy use of filler words detected. Try to replace "${topFiller}" with a brief silent pause.`);
    } else {
      this.liveSuggestions.push("✅ Clean structural vocabulary with minimal filler words.");
    }

    if (words.includes("i") && words.includes("don't") && words.includes("know")) {
      this.liveSuggestions.push("💡 Tip: Instead of saying 'I don't know', phrase it as: 'I am familiar with the high-level concept, but would love to deep dive into this.'");
    }

    // Notify active UI page elements to redraw
    this.triggerUpdate();
  }

  triggerUpdate() {
    const event = new CustomEvent("copilot-update", { detail: this });
    window.dispatchEvent(event);
  }

  // Draws a canvas-based gauge for confidence score
  drawConfidenceGauge(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height - 15;
    const radius = Math.min(width, height) - 25;

    // Draw background track arc
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, 2 * Math.PI);
    ctx.lineWidth = 14;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineCap = "round";
    ctx.stroke();

    // Draw active confidence gradient arc
    const targetAngle = Math.PI + (this.confidenceScore / 100) * Math.PI;
    
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, targetAngle);
    ctx.lineWidth = 14;
    
    const grad = ctx.createLinearGradient(0, cy, width, cy);
    grad.addColorStop(0, "#7c3aed"); // Violet
    grad.addColorStop(0.5, "#8b5cf6"); // Purple
    grad.addColorStop(1, "#06b6d4"); // Cyan
    
    ctx.strokeStyle = grad;
    ctx.lineCap = "round";
    ctx.stroke();

    // Draw outer glow shadow
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#06b6d4";
    
    // Draw running knob dot
    const knobX = cx + radius * Math.cos(targetAngle);
    const knobY = cy + radius * Math.sin(targetAngle);
    ctx.beginPath();
    ctx.arc(knobX, knobY, 9, 0, 2 * Math.PI);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    // Reset shadow
    ctx.shadowBlur = 0;

    // Draw values text
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 2.5rem Sora";
    ctx.fillText(`${this.confidenceScore}%`, cx, cy - radius / 2.2);

    ctx.fillStyle = "#9ca3af";
    ctx.font = "500 0.8rem Inter";
    ctx.fillText("HIRING CONFIDENCE", cx, cy - 8);
  }
}

window.copilotEngine = new CopilotEngine();
