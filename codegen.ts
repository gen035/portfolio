import { loadEnvConfig } from '@next/env';
import type { CodegenConfig } from '@graphql-codegen/cli';

loadEnvConfig(process.cwd());

const spaceId = process.env.CONTENTFUL_SPACE_ID;
const environment = process.env.CONTENTFUL_ENVIRONMENT || 'master';
const token = process.env.CONTENTFUL_DELIVERY_TOKEN;
if (!spaceId || !token) {
  throw new Error('codegen needs CONTENTFUL_SPACE_ID and CONTENTFUL_DELIVERY_TOKEN in .env.local');
}

/**
 * Generates typed string documents from the live Contentful schema. Output is committed so CI and
 * builds need no Contentful access; re-run after every content-model migration.
 */
const config: CodegenConfig = {
  overwrite: true,
  schema: [
    {
      [`https://graphql.contentful.com/content/v1/spaces/${spaceId}/environments/${environment}`]: {
        headers: { Authorization: `Bearer ${token}` },
      },
    },
  ],
  documents: ['src/lib/contentful/queries/**/*.ts'],
  generates: {
    'src/lib/contentful/__generated__/': {
      preset: 'client',
      presetConfig: { fragmentMasking: false },
      config: {
        documentMode: 'string',
        enumsAsTypes: true,
        useTypeImports: true,
        avoidOptionals: false,
        scalars: {
          JSON: 'unknown',
          DateTime: 'string',
          Dimension: 'number',
          HexColor: 'string',
          Quality: 'number',
        },
      },
    },
  },
  ignoreNoDocuments: false,
};

export default config;
