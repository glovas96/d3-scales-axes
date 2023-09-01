import { select } from 'd3-selection';
import { scaleBand, scaleLinear } from 'd3-scale';
import { axisBottom, axisLeft } from 'd3-axis';
import { max } from 'd3-array';

const margin = { top: 16, right: 16, bottom: 40, left: 44 };
const width = 560;
const height = 320;

export async function renderChart(host, data) {
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const x = scaleBand()
    .domain(data.map((d) => d.month))
    .range([0, innerW])
    .padding(0.2);

  const y = scaleLinear()
    .domain([0, max(data, (d) => d.value)])
    .nice()
    .range([innerH, 0]);

  const svg = select(host).selectAll('svg').data([null]).join('svg').attr('viewBox', `0 0 ${width} ${height}`);

  const g = svg.selectAll('g.plot').data([null]).join('g').attr('transform', `translate(${margin.left},${margin.top})`);

  g.selectAll('g.x-axis')
    .data([null])
    .join('g')
    .attr('class', 'x-axis')
    .attr('transform', `translate(0,${innerH})`)
    .call(axisBottom(x));

  g.selectAll('g.y-axis').data([null]).join('g').attr('class', 'y-axis').call(axisLeft(y).ticks(5));

  g.selectAll('rect.bar')
    .data(data, (d) => d.month)
    .join('rect')
    .attr('class', 'bar')
    .attr('x', (d) => x(d.month))
    .attr('y', (d) => y(d.value))
    .attr('width', x.bandwidth())
    .attr('height', (d) => innerH - y(d.value))
    .attr('fill', '#2563eb');
}

async function main() {
  const host = document.getElementById('chart');
  const data = await fetch('/series.json').then((r) => r.json());
  await renderChart(host, data);
}

main();