"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CONTEXTUAL_RULES = void 0;
exports.CONTEXTUAL_RULES = [
    {
        id: 'DIGITAL_TAX_ERROR',
        matchAll: ['tax'],
        matchAny: ['portal', 'error', 'login', '404', 'receipt', 'payment failed'],
        boost: { department: 'IT', score: 100 },
        reason: 'Technical portal/error detected within a tax context, routing to IT.',
    },
    {
        id: 'RIVERBANK_ENCROACHMENT',
        matchAny: ['khola', 'river', 'riverbank', 'sarbajanik jagga'],
        matchAll: ['encroachment', 'micheko', 'wall'],
        boost: { department: 'LAND_PROT', score: 100 },
        reason: 'Public land or riverbank encroachment detected.',
    },
    {
        id: 'NEIGHBOR_WASTE_DISPUTE',
        matchAny: ['neighbor', 'chhimeki'],
        matchAll: ['garbage', 'fohor'],
        boost: { department: 'JUDICIAL', score: 100 },
        reason: 'Neighbor dispute over waste detected, routing to Judicial for mediation.',
    },
    {
        id: 'SEPTIC_SANITATION',
        matchAny: ['septic', 'tank', 'smell'],
        matchAll: ['leak', 'overflow'],
        boost: { department: 'ENV', score: 100 },
        reason: 'Sanitation/Septic hazard detected, routing to Environment.',
    },
    {
        id: 'MEAT_SHOP_HYGIENE',
        matchAll: [],
        matchAny: ['meat shop', 'masu pasal', 'मासु पसल'],
        boost: { department: 'LIVESTOCK', score: 90 },
        reason: 'Meat shop oversight mandate detected.',
    },
    {
        id: 'PUBLIC_SPACE_WASTE',
        matchAny: ['pati', 'sattal', 'public shelter'],
        matchAll: ['garbage', 'fohor'],
        boost: { department: 'POLICE', score: 90 },
        reason: 'Public space management/enforcement detected.',
    },
];
//# sourceMappingURL=contextual-rules.js.map