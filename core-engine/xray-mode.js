/**
 * Global [X] Backstage / Atelier X-Ray Mode & Endowed Progress Ledger
 * Toggles site-wide data-xray="true|false" attribute and tracks explored studio artifacts.
 */
export class ExperienceController {
  constructor({ totalArtifacts = 12, onXRayChange, onProgressChange, foley } = {}) {
    this.xray = false;
    this.totalArtifacts = totalArtifacts;
    this.exploredSet = new Set(['HOOK_01']); // Endowed progress starts at 1 unlocked
    this.onXRayChange = onXRayChange;
    this.onProgressChange = onProgressChange;
    this.foley = foley;
    this._bindHotkeys();
  }

  _bindHotkeys() {
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.key.toLowerCase() === 'x') {
        this.toggleXRay();
      }
    });
  }

  toggleXRay(forceState) {
    this.xray = typeof forceState === 'boolean' ? forceState : !this.xray;
    document.documentElement.setAttribute('data-xray', String(this.xray));
    if (this.foley) this.foley.tick(this.xray ? 2400 : 1200, 0.09);
    if (this.xray) this.markExplored('XRAY_BACKSTAGE');
    if (this.onXRayChange) this.onXRayChange(this.xray);
    return this.xray;
  }

  markExplored(artifactId) {
    const prevSize = this.exploredSet.size;
    this.exploredSet.add(artifactId);
    if (this.exploredSet.size !== prevSize) {
      if (this.foley) this.foley.tick(2100, 0.05);
      if (this.onProgressChange) {
        this.onProgressChange({
          count: this.exploredSet.size,
          total: this.totalArtifacts,
          percent: Math.min(100, Math.round((this.exploredSet.size / this.totalArtifacts) * 100))
        });
      }
    }
  }
}
