import Resolver from '@forge/resolver';
import { kvs, Filter, FilterConditions } from '@forge/kvs';
import { handlePanel } from './panel';

const entityName = 'rehearsal-round';
const entity = kvs.entity(entityName);
const store = {
  get: key => entity.get(key),
  replace(key, revision, value) {
    if (revision === 0) return entity.set(key, value, { keyPolicy: 'FAIL_IF_EXISTS' });
    const conditions = new Filter().and('revision', FilterConditions.equalTo(revision));
    return kvs.transact().set(key, value, { entityName, conditions }).execute();
  }
};

const resolver = new Resolver();
resolver.define('session', ({ context, payload }) => handlePanel(store, context.extension.issue, payload));
export const handler = resolver.getDefinitions();
