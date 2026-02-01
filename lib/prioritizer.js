class ProjectPrioritizer {
  // Score a project idea (1-100)
  scoreProject(name, factors) {
    // factors = { marketSize, effort, revenuePerUnit, competition, urgency, skillGap }
    const {
      marketSize = 50,      // 1-100: how many people want this
      effort = 50,          // 1-100: hours to ship (100 = many hours)
      revenuePerUnit = 50,  // 1-100: potential per unit
      competition = 50,     // 1-100: how many competitors
      urgency = 50,         // 1-100: how soon should it exist
      skillGap = 30         // 1-100: how much new learning needed
    } = factors;

    // Score formula: favor high market + revenue, low effort + competition + skill gap
    const score = (
      (marketSize * 0.25) +           // Market demand matters
      (revenuePerUnit * 0.20) +       // Revenue potential matters
      (urgency * 0.15) +              // Time sensitivity matters
      ((100 - effort) * 0.20) +       // Fast shipping wins
      ((100 - competition) * 0.10) +  // But not as much as market
      ((100 - skillGap) * 0.10)       // Reduce if high learning curve
    );

    return {
      name,
      score: Math.round(score),
      factors,
      recommendation: this.getRecommendation(score)
    };
  }

  // Score multiple projects
  rankProjects(projects) {
    const scored = projects.map(p => this.scoreProject(p.name, p.factors));
    return scored.sort((a, b) => b.score - a.score);
  }

  getRecommendation(score) {
    if (score >= 80) return '🔥 SHIP IMMEDIATELY - High impact, low friction';
    if (score >= 70) return '✅ BUILD THIS - Good market fit, reasonable effort';
    if (score >= 60) return '⚠️  MAYBE - Interesting but not urgent';
    if (score >= 50) return '❓ QUESTION - Might not be worth it';
    return '❌ PASS - Low priority, high effort, unclear market';
  }

  // Decision matrix: quick yes/no on 3 criteria
  quickDecision(name, onMoltbook = false, freeOrPaid = 'both', buildTime = '1h') {
    const decisions = {
      onMoltbook: onMoltbook ? 1 : 0,      // Is there audience?
      freeOrPaid: freeOrPaid === 'free' ? 0.7 : 1, // Paid = higher ROI
      buildTime: buildTime === '1h' ? 1 : buildTime === '2h' ? 0.8 : 0.6
    };

    const score = (decisions.onMoltbook + decisions.freeOrPaid + decisions.buildTime) / 3 * 100;
    
    return {
      name,
      score: Math.round(score),
      decision: score > 70 ? '🚀 SHIP' : score > 50 ? '🤔 THINK' : '⏸️ SKIP'
    };
  }
}

module.exports = { ProjectPrioritizer };
