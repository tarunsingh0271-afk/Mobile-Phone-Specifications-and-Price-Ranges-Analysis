import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { getAllSmartphones, getSmartphoneById } from './server/db.ts';
import {
  computeBrandComparison,
  computeDatasetSummary,
  computePriceRangeAnalysis,
  DEFAULT_FILTERS,
  filterAndSortSmartphones,
  generateCsvReport,
  recommendByBudget,
} from './src/utils/analytics.ts';
import type {
  FilterCriteria,
  PriceBracketId,
  ProcessorTier,
  RecommendationPriority,
  SortOption,
} from './src/types/smartphone.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'MobileScope API',
      datasetMode: 'demonstration',
      totalModels: getAllSmartphones().length,
    });
  });

  // GET /api/smartphones - Multi-facet search, filter, sort, and pagination
  app.get('/api/smartphones', (req, res) => {
    try {
      const allPhones = getAllSmartphones();
      const query = typeof req.query.q === 'string' ? req.query.q : '';
      const brand = typeof req.query.brand === 'string' ? req.query.brand : 'all';
      const priceBracket = (typeof req.query.priceBracket === 'string'
        ? req.query.priceBracket
        : 'all') as PriceBracketId | 'all';
      const minRam = Number(req.query.minRam) || 0;
      const minStorage = Number(req.query.minStorage) || 0;
      const processorTier = (typeof req.query.processorTier === 'string'
        ? req.query.processorTier
        : 'all') as ProcessorTier | 'all';
      const minBattery = Number(req.query.minBattery) || 0;
      const minCameraMp = Number(req.query.minCameraMp) || 0;
      const network5g = (req.query.network5g === '5g' || req.query.network5g === '4g'
        ? req.query.network5g
        : 'all') as FilterCriteria['network5g'];
      const sort = (typeof req.query.sort === 'string' ? req.query.sort : 'price-asc') as SortOption;

      const criteria: FilterCriteria = {
        ...DEFAULT_FILTERS,
        query,
        brand,
        priceBracket,
        minRam,
        minStorage,
        processorTier,
        minBattery,
        minCameraMp,
        network5g,
      };

      const filtered = filterAndSortSmartphones(allPhones, criteria, sort);
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const offset = (page - 1) * limit;
      const items = filtered.slice(offset, offset + limit);

      res.json({
        items,
        total,
        page,
        limit,
        totalPages,
        summary: computeDatasetSummary(allPhones),
      });
    } catch (error) {
      console.error('Error querying smartphones:', error);
      res.status(500).json({ error: 'Failed to load smartphones dataset' });
    }
  });

  // GET /api/smartphones/:id - Single smartphone full specification record
  app.get('/api/smartphones/:id', (req, res) => {
    const phone = getSmartphoneById(req.params.id);
    if (!phone) {
      res.status(404).json({ error: 'Smartphone model not found' });
      return;
    }
    res.json(phone);
  });

  // GET /api/analytics - Price brackets, brand comparison, and summary KPIs
  app.get('/api/analytics', (_req, res) => {
    try {
      const phones = getAllSmartphones();
      res.json({
        summary: computeDatasetSummary(phones),
        priceRanges: computePriceRangeAnalysis(phones),
        brandComparison: computeBrandComparison(phones),
      });
    } catch (error) {
      console.error('Error computing analytics:', error);
      res.status(500).json({ error: 'Failed to compute smartphone analytics' });
    }
  });

  // GET /api/recommendations - Budget-based smartphone advisor
  app.get('/api/recommendations', (req, res) => {
    try {
      const phones = getAllSmartphones();
      const budget = Math.max(5000, Number(req.query.budget) || 30000);
      const priority = (typeof req.query.priority === 'string'
        ? req.query.priority
        : 'balanced') as RecommendationPriority;
      const limit = Math.min(10, Math.max(1, Number(req.query.limit) || 4));

      const recommendations = recommendByBudget(phones, budget, priority, limit);
      res.json({
        budget,
        priority,
        count: recommendations.length,
        recommendations,
      });
    } catch (error) {
      console.error('Error computing recommendations:', error);
      res.status(500).json({ error: 'Failed to compute recommendations' });
    }
  });

  // GET /api/export/csv - Downloadable CSV report
  app.get('/api/export/csv', (req, res) => {
    try {
      const phones = getAllSmartphones();
      const brand = typeof req.query.brand === 'string' ? req.query.brand : 'all';
      const priceBracket = (typeof req.query.priceBracket === 'string'
        ? req.query.priceBracket
        : 'all') as PriceBracketId | 'all';

      const subset = filterAndSortSmartphones(
        phones,
        { ...DEFAULT_FILTERS, brand, priceBracket },
        'price-asc'
      );

      const csv = generateCsvReport(subset);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="mobilescope-smartphone-analysis.csv"'
      );
      res.send(csv);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      res.status(500).json({ error: 'Failed to generate CSV report' });
    }
  });

  // Mount Vite in development or serve built dist/ in production
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MobileScope server running at http://localhost:${PORT}`);
  });
}

startServer();
