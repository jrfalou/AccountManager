import React, { useMemo, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';

export default function NetDonut(props) {
  const { title, data, themeMode = 'dark', onSliceClick } = props;
  const isDark = themeMode !== 'light';

  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    title: {
      text: title || '',
      left: 'center',
      textStyle: {
        color: isDark ? '#e0e0e0' : '#212121',
        fontSize: 16,
        fontWeight: 'normal',
      },
    },
    tooltip: {
      trigger: 'item',
      formatter: params => {
        // params.value is absolute; params.data.signed holds the signed value
        const signed = params.data && typeof params.data.signed === 'number' ? params.data.signed : params.value;
        const currency = '€ ';
        const absFormatted = Math.abs(signed).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const signPrefix = signed < 0 ? '-' : '';
        return `${params.name}<br/>${currency}${signPrefix}${absFormatted} (${params.percent}%)`;
      },
    },
    legend: {
      orient: 'horizontal',
      bottom: 0,
      textStyle: { color: isDark ? '#bdbdbd' : '#424242' },
    },
    series: [
      {
        name: title || '',
        type: 'pie',
        radius: ['50%', '70%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 4,
          borderColor: isDark ? '#121212' : '#fafafa',
          borderWidth: 1,
        },
        label: {
          show: false,
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
              fontSize: 16,
            fontWeight: 'bold',
            color: isDark ? '#fff' : '#000',
          },
        },
        labelLine: {
          show: false,
        },
        data: (data || []).map(d => {
          const signed = typeof d.signed === 'number' ? d.signed : d.value;
          const value = Math.abs(signed);
          const color = signed >= 0 ? (isDark ? '#66bb6a' : '#2e7d32') : (isDark ? '#ef5350' : '#c62828');
          return {
            name: d.name,
            value,
            signed,
            itemStyle: { color },
          };
        }),
      },
    ],
  }), [title, data, isDark]);

  const clickHandler = useCallback((params) => {
    if (onSliceClick && params && params.name) {
      onSliceClick(params.name);
    }
  }, [onSliceClick]);

  const onEvents = useMemo(() => onSliceClick ? { click: clickHandler } : undefined, [onSliceClick, clickHandler]);
  const chartStyle = useMemo(() => ({ height: 320, width: '100%' }), []);

  return (
    <ReactECharts
      option={option}
      notMerge
      lazyUpdate
      theme={isDark ? 'dark' : undefined}
      onEvents={onEvents}
      style={chartStyle}
    />
  );
}


