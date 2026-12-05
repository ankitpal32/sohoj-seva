import annapurnaV1 from '../../config/schemes/annapurnaYojana.v1.json';
import mksnV1 from '../../config/schemes/mksn.v1.json';
import bharoshaV1 from '../../config/schemes/bharosha.v1.json';
import { validateSchemeConfig } from './schemaValidator';

const SCHEME_REGISTRY = {
  'annapurna-yojana': {
    '1.0.0': annapurnaV1,
  },
  mksn: {
    '1.0.0': mksnV1,
  },
  bharosha: {
    '1.0.0': bharoshaV1,
  },
};

const LATEST_VERSIONS = {
  'annapurna-yojana': '1.0.0',
  mksn: '1.0.0',
  bharosha: '1.0.0',
};

const CATALOG_ORDER = ['annapurna-yojana', 'mksn', 'bharosha'];

/**
 * Loads and validates a versioned scheme configuration.
 * @param {string} schemeId
 * @param {string} [version]
 * @returns {object}
 */
export function getSchemeConfig(schemeId = 'annapurna-yojana', version) {
  const versions = SCHEME_REGISTRY[schemeId];
  if (!versions) {
    throw new Error(`Unknown schemeId: ${schemeId}`);
  }

  const targetVersion = version || LATEST_VERSIONS[schemeId];
  const config = versions[targetVersion];
  if (!config) {
    throw new Error(`Unknown version "${targetVersion}" for scheme "${schemeId}".`);
  }

  const validation = validateSchemeConfig(config);
  if (!validation.valid) {
    throw new Error(
      `Invalid scheme configuration (${schemeId}@${targetVersion}): ${validation.errors.join('; ')}`
    );
  }

  return config;
}

/**
 * Lists available version tags for a scheme.
 * @param {string} schemeId
 * @returns {string[]}
 */
export function getAvailableSchemeVersions(schemeId = 'annapurna-yojana') {
  return Object.keys(SCHEME_REGISTRY[schemeId] || {});
}

/**
 * Returns validated latest configurations for all registered schemes in display order.
 * @returns {object[]}
 */
export function listSchemeCatalog() {
  return CATALOG_ORDER.map((id) => getSchemeConfig(id));
}
