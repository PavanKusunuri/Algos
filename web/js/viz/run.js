// The bridge between a lesson module (pure algorithm) and the player (pure display).
import { parseSnippet } from '../kit.js';

/** The tagged JavaScript and Python listings of one operation. */
export const codeFor = (topic, op) => ({ js: parseSnippet(topic.snippets[op].js), py: parseSnippet(topic.snippets[op].py) });
export const opLabel = (topic, op) => (topic.ops.find((o) => o.id === op)?.label ?? op).replace(/<[^>]+>/g, '');

/** The arguments an operation starts with. */
export const defaultArgs = (topic, inst, op) => Object.fromEntries(topic.ops.find((o) => o.id === op).args.map((a) => [a.n, inst.defaults?.[a.n]?.() ?? a.d]));

export const loadTopic = async (id) => (await import(`../topics/${id}.js`)).default;
