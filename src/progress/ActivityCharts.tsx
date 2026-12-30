import { useState } from 'react';
import styled from 'styled-components';
import { useApp } from '../context/AppContext';
import { Muted, Table } from './Page';
import { PASS_SCORE } from './course';
import { sum } from './statistics';
import { formatDate, formatNumber, formatTime } from './text';
import type { Activity } from './types';

const texts = {
  en: {
    lessons: 'Lessons completed',
    time: 'Time in lessons',
    score: 'Average score',
    all: (total: string) => `${total} in all`,
    scale: `Out of 100. The line is the score needed to pass, ${PASS_SCORE}.`,
    table: 'The same numbers in a table',
    day: 'Day',
    week: 'Seven days from',
  },
  es: {
    lessons: 'Lecciones completadas',
    time: 'Tiempo en lecciones',
    score: 'Nota media',
    all: (total: string) => `${total} en total`,
    scale: `Sobre 100. La línea es la nota para aprobar, ${PASS_SCORE}.`,
    table: 'Los mismos números en una tabla',
    day: 'Día',
    week: 'Siete días desde el',
  },
};

const Charts = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: 1.5rem;

  /* The background of the page in the light theme gets too dark for the color of the bars */
  > div {
    padding: 1rem;
    border-radius: ${({ theme }) => theme.borderRadius.md};
    background: ${({ theme }) => theme.colors.background.surface};
  }

  h3 {
    font-size: 1rem;
  }
`;

const Plot = styled.div`
  position: relative;
  display: flex;
  height: 8rem;
  margin-top: 1.75rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border.primary};
  border-bottom: 1px solid ${({ theme }) => theme.colors.text.secondary};
`;

const Top = styled.span`
  position: absolute;
  bottom: 100%;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: 0.875rem;
`;

const PassLine = styled.div`
  position: absolute;
  right: 0;
  bottom: ${PASS_SCORE}%;
  left: 0;
  border-top: 1.5px dashed ${({ theme }) => theme.colors.text.secondary};
`;

/** All the height responds to the pointer, not only what is painted. */
const Slot = styled.div`
  position: relative;
  flex: 1;

  &[data-pointed] {
    background: ${({ theme }) => theme.colors.background.active};
  }
`;

const Bar = styled.div`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  width: calc(100% - 2px);
  max-width: 1.5rem;
  min-height: 2px;
  margin: 0 auto;
  border-radius: 4px 4px 0 0;
  background: ${({ theme }) => theme.colors.text.accent};
`;

const Dot = styled.div`
  position: absolute;
  left: 50%;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.text.accent};
  transform: translate(-50%, 50%);
`;

const Dates = styled.div`
  display: flex;
  justify-content: space-between;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: 0.875rem;
`;

interface ChartProps {
  title: string;
  /** What is said while no day is pointed at. */
  summary: string;
  values: Array<number | null>;
  format: (value: number) => string;
  /** The value that fills the height. */
  top: number;
  isScore?: boolean;
}

interface ActivityChartsProps {
  activity: Activity[];
  isWeekly: boolean;
}

/** Three charts with the same days, so that pointing at one of them says the numbers of the three. */
export function ActivityCharts({ activity, isWeekly }: ActivityChartsProps) {
  const { language } = useApp().state;
  const text = texts[language];
  const [pointedTime, setPointedTime] = useState<number | null>(null);
  // By its date, because the period can change with the keyboard while the pointer stays where it is
  const pointed = activity.findIndex(({ date }) => date.getTime() === pointedTime);
  const number = (value: number) => formatNumber(value, language);
  const numberOrNone = (value: number | null) => (value === null ? '—' : number(value));
  const day = (date: Date) => formatDate(date, language);
  const when = (date: Date) => (isWeekly ? `${text.week} ${day(date)}` : day(date));

  const chart = ({ title, summary, values, format, top, isScore }: ChartProps) => {
    const value = pointed < 0 ? null : values[pointed];
    return (
      <div>
        <h3>{title}</h3>
        <Muted>
          {pointed < 0
            ? summary
            : `${when(activity[pointed].date)}: ${value === null ? '—' : format(value)}`}
        </Muted>
        <Plot
          role="img"
          aria-label={`${title}. ${summary}`}
          onPointerLeave={() => setPointedTime(null)}
        >
          <Top>{format(top)}</Top>
          {isScore && <PassLine />}
          {values.map((height, i) => {
            const position = `${((height ?? 0) / top) * 100}%`;
            const start = activity[i].date.getTime();
            return (
              <Slot
                key={start}
                data-pointed={i === pointed || undefined}
                onPointerEnter={() => setPointedTime(start)}
              >
                {isScore && height !== null && (
                  <Dot data-testid="value" style={{ bottom: position }} />
                )}
                {!isScore && height !== 0 && (
                  <Bar data-testid="value" style={{ height: position }} />
                )}
              </Slot>
            );
          })}
        </Plot>
        <Dates aria-hidden>
          <span>{day(activity[0].date)}</span>
          <span>{day(activity[activity.length - 1].date)}</span>
        </Dates>
      </div>
    );
  };

  const lessons = activity.map(({ lessonsCompleted }) => lessonsCompleted);
  const time = activity.map(({ timeSpent }) => timeSpent);
  return (
    <>
      <Charts>
        {chart({
          title: text.lessons,
          summary: text.all(number(sum(lessons))),
          values: lessons,
          format: number,
          top: Math.max(1, ...lessons),
        })}
        {chart({
          title: text.time,
          summary: text.all(formatTime(sum(time))),
          values: time,
          format: formatTime,
          top: Math.max(60, ...time),
        })}
        {chart({
          title: text.score,
          summary: text.scale,
          values: activity.map(({ averageScore }) => averageScore),
          format: number,
          top: 100,
          isScore: true,
        })}
      </Charts>
      <details>
        <summary>{text.table}</summary>
        <Table aria-label={text.table}>
          <thead>
            <tr>
              <th scope="col">{isWeekly ? text.week : text.day}</th>
              <th scope="col">{text.lessons}</th>
              <th scope="col">{text.time}</th>
              <th scope="col">{text.score}</th>
            </tr>
          </thead>
          <tbody>
            {activity.map(({ date, lessonsCompleted, timeSpent, averageScore }) => (
              <tr key={date.getTime()}>
                <th scope="row">{day(date)}</th>
                <td>{number(lessonsCompleted)}</td>
                <td>{formatTime(timeSpent)}</td>
                <td>{numberOrNone(averageScore)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </details>
    </>
  );
}
