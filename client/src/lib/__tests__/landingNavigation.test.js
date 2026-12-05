import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANDING_NAV_ITEMS } from '../../features/landing/landingNavItems';
import en from '../../localization/en';
import bn from '../../localization/bn';

describe('Public Landing Page & Navigation Integrity', () => {
  it('ensures every navbar anchor ID exists in the landing components', () => {
    const landingFiles = [
      'src/features/landing/LandingHero.jsx',
      'src/features/landing/LandingCoreSections.jsx',
      'src/features/landing/LandingTrustAndFaq.jsx',
    ];
    const combinedSource = landingFiles
      .map((f) => fs.readFileSync(path.resolve(f), 'utf8'))
      .join('\n');

    expect(LANDING_NAV_ITEMS).toHaveLength(8);
    for (const item of LANDING_NAV_ITEMS) {
      expect(combinedSource).toContain(`id="${item.id}"`);
    }
  });

  it('verifies complete Bengali and English copy for all 12 landing sections', () => {
    for (const dict of [en, bn]) {
      expect(dict.landing.hero.title).toBeTruthy();
      expect(dict.landing.hero.bengaliHeading).toBeTruthy();
      expect(dict.landing.about.paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(dict.landing.howItWorks.steps).toHaveLength(4);
      expect(dict.landing.scheme.title).toBeTruthy();
      expect(dict.landing.features.items).toHaveLength(10);
      expect(dict.landing.experiences.citizen.cta).toBeTruthy();
      expect(dict.landing.experiences.operator.cta).toBeTruthy();
      expect(dict.landing.experiences.supervisor.cta).toBeTruthy();
      expect(dict.landing.why.items).toHaveLength(6);
      expect(dict.landing.privacy.points.length).toBeGreaterThanOrEqual(4);
      expect(dict.landing.faq.items).toHaveLength(8);
      expect(dict.landing.finalCta.title).toBeTruthy();
      expect(dict.landing.footer.legalStatement).toBeTruthy();
    }
  });

  it('ensures all landing CTA routes correspond to real routes in App.jsx', () => {
    const appSource = fs.readFileSync(path.resolve('src/app/App.jsx'), 'utf8');
    expect(appSource).toContain('path="/citizen"');
    expect(appSource).toContain('path="/operator"');
    expect(appSource).toContain('path="new-session"');
    expect(appSource).toContain('path="schemes"');
    expect(appSource).toContain('path="/supervisor"');
  });
});
