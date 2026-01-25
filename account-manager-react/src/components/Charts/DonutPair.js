import React, { useMemo, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';

export default function DonutPair(props) {
  const { dataLeft = [], dataRight = [], themeMode = 'dark', height = 400, labelMinPercent = 15, onSliceClick } = props;
  const isDark = themeMode !== 'light';

  const option = useMemo(() => {
    const abs = v => Math.abs(typeof v === 'number' ? v : 0);
    const val = d => (typeof d.signed === 'number' ? d.signed : (d.value || 0));
    const isTotalName = (n) => typeof n === 'string' && /total/i.test(n);
    const filterTotals = (list) => (Array.isArray(list) ? list.filter(d => d && !isTotalName(d.name)) : []);

    // Exclude any "Total" categories
    const leftData = filterTotals(dataLeft);
    const rightData = filterTotals(dataRight);
    const byName = list => {
      const m = new Map();
      list.forEach(d => m.set(d.name, d));
      return m;
    };
    const leftMap = byName(leftData);
    const rightMap = byName(rightData);

    // Compute by-sign totals for left (Net1)
    let leftPos = 0, leftNeg = 0;
    leftData.forEach(d => {
      const v = val(d);
      if (v >= 0) leftPos += Math.abs(v); else leftNeg += Math.abs(v);
    });

    // Compute left-based percent map (by sign)
    const leftPctMap = new Map();
    leftData.forEach(d => {
      const v = val(d);
      const denom = v >= 0 ? leftPos : leftNeg;
      const pct = denom > 0 ? (Math.abs(v) / denom) * 100 : 0;
      leftPctMap.set(d.name, pct);
    });

    // For categories only in right, compute their own by-sign percent for shade baseline
    let rightPos = 0, rightNeg = 0;
    rightData.forEach(d => {
      const v = val(d);
      if (v >= 0) rightPos += Math.abs(v); else rightNeg += Math.abs(v);
    });
    const rightPctOnlyMap = new Map();
    rightData.forEach(d => {
      if (!leftMap.has(d.name)) {
        const v = val(d);
        const denom = v >= 0 ? rightPos : rightNeg;
        const pct = denom > 0 ? (Math.abs(v) / denom) * 100 : 0;
        rightPctOnlyMap.set(d.name, pct);
      }
    });

    // Build legend order: left by descending percent, then right-only by their own percent
    const leftSorted = [...leftData].sort((a, b) => (leftPctMap.get(b.name) || 0) - (leftPctMap.get(a.name) || 0));
    const rightOnly = rightData.filter(d => !leftMap.has(d.name))
      .sort((a, b) => (rightPctOnlyMap.get(b.name) || 0) - (rightPctOnlyMap.get(a.name) || 0));
    const legendNames = [...leftSorted.map(d => d.name), ...rightOnly.map(d => d.name)];

    // Discrete high-contrast palettes (light -> dark, 7 steps)
    const GREEN = ['#C8E6C9','#A5D6A7','#81C784','#66BB6A','#4CAF50','#43A047','#2E7D32'];
    const RED = ['#FFCDD2','#EF9A9A','#E57373','#EF5350','#F44336','#E53935','#C62828'];
    const BLUE = ['#BBDEFB','#90CAF9','#64B5F6','#42A5F5','#2196F3','#1E88E5','#1565C0'];
    const ORANGE = ['#FFE0B2','#FFCC80','#FFB74D','#FFA726','#FF9800','#FB8C00','#EF6C00'];
    const STEPS = 7;

    // Rank-based mapping: largest -> darkest
    const rankToIndex = (rank, total) => {
      if (total <= 1) return STEPS - 1;
      const frac = (rank - 1) / (total - 1);
      const idx = Math.round((STEPS - 1) * (1 - frac));
      return Math.min(STEPS - 1, Math.max(0, idx));
    };

    // Build rank index maps
    const leftPosItems = leftData.filter(d => val(d) >= 0).sort((a, b) => (leftPctMap.get(b.name) || 0) - (leftPctMap.get(a.name) || 0));
    const leftNegItems = leftData.filter(d => val(d) < 0).sort((a, b) => (leftPctMap.get(b.name) || 0) - (leftPctMap.get(a.name) || 0));
    const leftRankIdxMap = new Map();
    leftPosItems.forEach((d, i) => leftRankIdxMap.set(d.name, rankToIndex(i + 1, leftPosItems.length)));
    leftNegItems.forEach((d, i) => leftRankIdxMap.set(d.name, rankToIndex(i + 1, leftNegItems.length)));

    const rightOnlyItems = rightData.filter(d => !leftMap.has(d.name));
    const rightOnlyPos = rightOnlyItems.filter(d => val(d) >= 0).sort((a, b) => (rightPctOnlyMap.get(b.name) || 0) - (rightPctOnlyMap.get(a.name) || 0));
    const rightOnlyNeg = rightOnlyItems.filter(d => val(d) < 0).sort((a, b) => (rightPctOnlyMap.get(b.name) || 0) - (rightPctOnlyMap.get(a.name) || 0));
    const rightOnlyRankIdxMap = new Map();
    rightOnlyPos.forEach((d, i) => rightOnlyRankIdxMap.set(d.name, rankToIndex(i + 1, rightOnlyPos.length)));
    rightOnlyNeg.forEach((d, i) => rightOnlyRankIdxMap.set(d.name, rankToIndex(i + 1, rightOnlyNeg.length)));
    const colorFor = (d) => {
      const name = d.name;
      const v = val(d);
      const signPos = v >= 0;
      const inLeft = leftMap.has(name);
      if (inLeft) {
        const i = leftRankIdxMap.get(name);
        const idx = typeof i === 'number' ? i : STEPS - 1;
        return signPos ? GREEN[idx] : RED[idx];
      } else {
        const i = rightOnlyRankIdxMap.get(name);
        const idx = typeof i === 'number' ? i : STEPS - 1;
        return signPos ? BLUE[idx] : ORANGE[idx];
      }
    };

    // Build series data with colors
    const seriesLeft = leftData.map(d => ({
      name: d.name,
      signed: val(d),
      value: Math.abs(val(d)),
      itemStyle: { color: colorFor(d) },
    }));
    const seriesRight = rightData.map(d => ({
      name: d.name,
      signed: val(d),
      value: Math.abs(val(d)),
      itemStyle: { color: colorFor(d) },
    }));

    // Tooltip percent by sign (for each series independently)
    const totalsLeft = seriesLeft.reduce((acc, x) => { if (x.signed >= 0) acc.pos += x.value; else acc.neg += x.value; return acc; }, { pos: 0, neg: 0 });
    const totalsRight = seriesRight.reduce((acc, x) => { if (x.signed >= 0) acc.pos += x.value; else acc.neg += x.value; return acc; }, { pos: 0, neg: 0 });

    const labelMinAngle = Math.max(0, Math.min(360, (Number(labelMinPercent) || 0) * 3.6));

    return {
      backgroundColor: 'transparent',
      legend: {
        type: 'scroll',
        orient: 'horizontal',
        bottom: 0,
        data: legendNames,
        textStyle: { color: isDark ? '#bdbdbd' : '#424242', fontSize: 15 },
        itemWidth: 14,
        itemHeight: 10,
      },
      tooltip: {
        trigger: 'item',
        formatter: params => {
          const dsigned = params.data && typeof params.data.signed === 'number' ? params.data.signed : 0;
          const currency = '€ ';
          const absVal = Math.abs(dsigned);
          const isLeftSeries = params.seriesIndex === 0;
          const denom = dsigned >= 0
            ? (isLeftSeries ? totalsLeft.pos : totalsRight.pos)
            : (isLeftSeries ? totalsLeft.neg : totalsRight.neg);
          const pctBySign = denom > 0 ? (absVal / denom) * 100 : 0;
          const absFormatted = absVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          const signPrefix = dsigned < 0 ? '-' : '';
          return `${params.name}<br/>${currency}${signPrefix}${absFormatted} (${pctBySign.toFixed(2)}%)`;
        },
      },
      series: [
        {
          name: 'Net1',
          type: 'pie',
          radius: ['50%', '70%'],
          center: ['25%', '45%'],
          minShowLabelAngle: labelMinAngle,
          avoidLabelOverlap: true,
          label: {
            show: true,
            position: 'outside',
            formatter: '{b}',
            color: isDark ? '#fff' : '#000',
            fontSize: 15,
            textShadowColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.6)',
            textShadowBlur: 2,
          },
          labelLine: { show: true, length: 12, length2: 8 },
          // Move labels that would truncate beyond chart bounds into the ring centerline
          labelLayout: (params) => {
            const sector = params.sector;
            if (!sector) return;
            const angle = (sector.startAngle + sector.endAngle) / 2;
            const rect = params.labelRect;
            const host = params.hostRect || params.viewRect || { x: 0, y: 0, width: 0, height: 0 };
            // Treat within ~36 degrees of horizontal as edge; cos(36deg) ~= 0.809
            const nearHorizontal = Math.abs(Math.cos(angle)) > 0.809;
            const overflow =
              rect && host && host.width
                ? (rect.x < 2 || (rect.x + rect.width) > (host.x + host.width - 2))
                : false;
            if (overflow || nearHorizontal) {
              const rMid = (sector.r0 + sector.r) / 2;
              const x = sector.cx + Math.cos(angle) * rMid;
              const y = sector.cy + Math.sin(angle) * rMid;
              return { x, y, align: 'center', verticalAlign: 'middle', labelLinePoints: [] };
            }
            return;
          },
          itemStyle: {
            borderRadius: 4,
            borderColor: isDark ? '#121212' : '#fafafa',
            borderWidth: 2,
          },
          data: seriesLeft,
        },
        {
          name: 'Net2',
          type: 'pie',
          radius: ['50%', '70%'],
          center: ['75%', '45%'],
          minShowLabelAngle: labelMinAngle,
          avoidLabelOverlap: true,
          label: {
            show: true,
            position: 'outside',
            formatter: '{b}',
            color: isDark ? '#fff' : '#000',
            fontSize: 15,
            textShadowColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.6)',
            textShadowBlur: 2,
          },
          labelLine: { show: true, length: 12, length2: 8 },
          labelLayout: (params) => {
            const sector = params.sector;
            if (!sector) return;
            const angle = (sector.startAngle + sector.endAngle) / 2;
            const rect = params.labelRect;
            const host = params.hostRect || params.viewRect || { x: 0, y: 0, width: 0, height: 0 };
            const nearHorizontal = Math.abs(Math.cos(angle)) > 0.809;
            const overflow =
              rect && host && host.width
                ? (rect.x < 2 || (rect.x + rect.width) > (host.x + host.width - 2))
                : false;
            if (overflow || nearHorizontal) {
              const rMid = (sector.r0 + sector.r) / 2;
              const x = sector.cx + Math.cos(angle) * rMid;
              const y = sector.cy + Math.sin(angle) * rMid;
              return { x, y, align: 'center', verticalAlign: 'middle', labelLinePoints: [] };
            }
            return;
          },
          itemStyle: {
            borderRadius: 4,
            borderColor: isDark ? '#121212' : '#fafafa',
            borderWidth: 2,
          },
          data: seriesRight,
        },
      ],
      textStyle: { color: isDark ? '#e0e0e0' : '#212121' },
    };
  }, [dataLeft, dataRight, themeMode, labelMinPercent]);

  const onEvents = useMemo(() => {
    const handleClick = (params) => {
      if (!onSliceClick) return;
      if (!params || params.componentType !== 'series' || params.seriesType !== 'pie') return;
      const name = params.name;
      const seriesName = params.seriesName; // 'Net1' | 'Net2'
      const signed = params.data && typeof params.data.signed === 'number' ? params.data.signed : 0;
      if (typeof name === 'string' && name.length > 0) {
        onSliceClick({ name, seriesName, signed });
      }
    };
    return { click: handleClick };
  }, [onSliceClick]);

  return (
    <ReactECharts
      option={option}
      notMerge
      lazyUpdate
      theme={isDark ? 'dark' : undefined}
      onEvents={onEvents}
      style={{ height, width: '100%' }}
    />
  );
}

