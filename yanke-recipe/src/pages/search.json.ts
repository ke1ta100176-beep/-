import { index } from '../lib/recipes';
import aliases from '../../data/aliases.json';

export const GET = () => new Response(JSON.stringify({ index, aliases }), { headers: { 'Content-Type': 'application/json' } });
