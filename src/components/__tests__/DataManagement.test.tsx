import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readText } from '../../progress/files';
import {
  blockStorage,
  collectDownloads,
  fillStorage,
  lesson,
  renderPage,
  stored,
  study,
  supportDialogs,
} from '../../progress/testing';
import type { StudentProgressManager } from '../../utils/studentProgress';
import DataManagement from '../DataManagement';

const jsonFile = (content: string) =>
  new File([content], 'copy.json', { type: 'application/json' });
const input = () => screen.getByLabelText<HTMLInputElement>(/^Choose a file/);
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const dialog = () => within(screen.getByRole('dialog'));
const confirm = (name: string) => userEvent.click(dialog().getByRole('button', { name }));

/** The text of a file that holds the progress of somebody else. */
const copyOf = async (progress: StudentProgressManager) => {
  const text = JSON.stringify(progress.exportProgress());
  localStorage.clear();
  return text;
};

/** What there is, without the moment of the export. */
const contents = (progress: StudentProgressManager) => {
  const { profile, progress: lessons, sessions } = progress.exportProgress();
  return { profile, lessons, sessions };
};

beforeEach(() => {
  localStorage.clear();
  supportDialogs();
});

test('exporting, deleting and importing gives back what there was, without reloading', async () => {
  const downloads = collectDownloads();
  const progress = await study([8, 1, 90, 10], [13, 40, 50, 20], [14, 40, 85, 25]);
  await progress.initializeProfile('<img src=x>', 'ada@example.com');
  const before = contents(progress);
  renderPage(<DataManagement />, progress);
  expect(screen.getByText('<img src=x>')).toBeInTheDocument();

  await press('Download my progress');
  expect(downloads.map(({ name }) => name)).toEqual(['pointer-quest-2026-01-15.json']);

  await press('Delete everything…');
  await confirm('Delete everything');
  expect(await screen.findByText('Everything has been deleted.')).toBeInTheDocument();
  expect(Object.keys(stored()).filter((key) => key.startsWith('pq-p'))).toEqual([]);
  expect(screen.queryByText('<img src=x>')).toBeNull();

  const text = await readText(new File([downloads[0].blob], 'copy.json'));
  await userEvent.upload(input(), jsonFile(text));
  expect(await screen.findByText('2 completed lessons have been imported.')).toBeInTheDocument();
  expect(contents(progress)).toEqual(before);
  expect(screen.getByText('<img src=x>')).toBeInTheDocument();
});

test('when there is progress it asks before replacing it, and says what is lost', async () => {
  const copy = await copyOf(await study([8, 1, 90, 10], [8, 2, 90, 10]));
  const progress = await study([8, 7, 90, 10]);
  renderPage(<DataManagement />, progress);

  await userEvent.upload(input(), jsonFile(copy));
  expect(await screen.findByRole('dialog', { name: 'Replace your progress?' })).toHaveTextContent(
    /What you have now \(1 completed lesson\) will be replaced with .* copy has \(2 completed lessons\)/,
  );
  await confirm('Cancel');
  expect(progress.getAllProgress().map(({ lessonId }) => lessonId)).toEqual([7]);

  // The same file again, which the browser does not announce if the input still has it
  expect(input().value).toBe('');
  await userEvent.upload(input(), jsonFile(copy));
  await screen.findByRole('dialog');
  await confirm('Replace');
  expect(await screen.findByText('2 completed lessons have been imported.')).toBeInTheDocument();
  expect(progress.getAllProgress().map(({ lessonId }) => lessonId)).toEqual([1, 2]);
});

const noFile: Array<[string, string, RegExp]> = [
  ['a file that is not JSON', 'hello', /not a JSON file/],
  ['a file of something else', '{"name":"react","version":"18.3.1"}', /version .*18\.3\.1/],
  ['a list', '[1, 2]', /not imported: there should be an object\. Nothing/],
  [
    'a file with lists inside lists, too many to go through them',
    `{"version":2,"profile":null,"progress":[],"sessions":[],"x":${'['.repeat(1e5)}${']'.repeat(1e5)}}`,
    /the browser could not read it/,
  ],
  ['a file without lessons', '{"profile":null}', /there should be a list in “progress”/],
  [
    'an impossible score',
    JSON.stringify({
      profile: null,
      sessions: [],
      progress: [lesson(1), lesson(2, { score: 900 })],
    }),
    /there should be .* from 0 to 100 in “progress\[1\]\.score”/,
  ],
];
test.each(noFile)('%s says why and changes nothing', async (_name, content, reason) => {
  const progress = await study([8, 7, 90, 10]);
  renderPage(<DataManagement />, progress);
  const before = stored();
  await userEvent.upload(input(), jsonFile(content));
  const message = await screen.findByText(/“copy.json” was not imported/);
  expect(message).toHaveTextContent(reason);
  expect(message).toHaveTextContent('Nothing has changed.');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(stored()).toEqual(before);
});

test('a file that does not fit says so and changes nothing', async () => {
  const copy = await copyOf(await study([8, 1, 90, 10], [8, 2, 90, 10]));
  const progress = await study();
  renderPage(<DataManagement />, progress);
  const free = fillStorage();
  await userEvent.upload(input(), jsonFile(copy));
  expect(await screen.findByText(/“copy.json” was not imported/)).toHaveTextContent('no room');
  free();
  expect(progress.getAllProgress()).toEqual([]);
});

test('before deleting everything it says exactly what goes away', async () => {
  const progress = await study([8, 1, 90, 10], [9, 2, 90, 10]);
  await progress.initializeProfile('Ada', 'ada@example.com');
  progress.createBackup();
  renderPage(<DataManagement />, progress);
  await press('Delete everything…');
  expect(
    dialog()
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual([
    'your progress: 2 completed lessons, their achievements and when you studied',
    'your profile, with the name and the email address',
    '1 backup, and any copy of data that could not be read',
  ]);
  await confirm('Cancel');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(progress.getAllProgress()).toHaveLength(2);
  expect(progress.listBackups()).toHaveLength(1);
});

test('a backup is made, restored and deleted', async () => {
  const progress = await study([8, 1, 90, 10]);
  renderPage(<DataManagement />, progress);
  expect(screen.getByText('There are no backups.')).toBeInTheDocument();
  await press('Make a backup');
  const backups = () => within(screen.getByRole('region', { name: 'Backups in this browser' }));
  expect(await backups().findByText('The backup has been made.')).toBeInTheDocument();
  expect(backups().getByRole('listitem')).toHaveTextContent(/Jan 15, 2026.*1 completed lesson/);

  await act(() => progress.recordLessonProgress(2, 90, 60));
  await userEvent.click(backups().getByRole('button', { name: /^Restore the backup of Jan 15/ }));
  await confirm('Replace');
  expect(await backups().findByText('1 completed lesson has been restored.')).toBeInTheDocument();
  expect(progress.getAllProgress().map(({ lessonId }) => lessonId)).toEqual([1]);

  await userEvent.click(backups().getByRole('button', { name: /^Delete the backup of Jan 15/ }));
  expect(screen.getByRole('dialog', { name: 'Delete this backup?' })).toBeInTheDocument();
  await confirm('Delete');
  expect(await backups().findByText('The backup has been deleted.')).toBeInTheDocument();
  expect(backups().getByText('There are no backups.')).toBeInTheDocument();
});

test('a backup that cannot be read can still be deleted', async () => {
  localStorage.setItem('pq-backup-1768474800000', '{"half":');
  const progress = await study();
  renderPage(<DataManagement />, progress);
  expect(screen.getByRole('listitem')).toHaveTextContent('It cannot be read');
  expect(screen.queryByRole('button', { name: /^Restore/ })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: /^Delete the backup/ }));
  await confirm('Delete');
  expect(localStorage.getItem('pq-backup-1768474800000')).toBeNull();
});

test('what could not be read is offered as it was', async () => {
  const downloads = collectDownloads();
  localStorage.setItem('pq-lesson-progress', JSON.stringify([lesson(1), { lessonId: 'two' }]));
  renderPage(<DataManagement />, await study());
  await press('Download what could not be read');
  expect(downloads[0].name).toMatch(/\.txt$/);
  expect(await readText(new File([downloads[0].blob], 'damaged'))).toBe('{"lessonId":"two"}');
});

test('the date when it started is there only if something has started', async () => {
  const progress = await study();
  renderPage(<DataManagement />, progress);
  expect(screen.queryByText('Since')).toBeNull();
  await act(() => progress.recordLessonProgress(1, 90, 60));
  expect(screen.getByText('Since')).toBeInTheDocument();
  expect(screen.getByText('Jan 15, 2026')).toBeInTheDocument();
});

test('with everything readable there is nothing about damaged data', async () => {
  renderPage(<DataManagement />, await study([8, 1, 90, 10]));
  expect(screen.queryByText(/could not be read/)).toBeNull();
});

describe('with the storage forbidden', () => {
  let allow: () => void;
  beforeEach(() => {
    allow = blockStorage();
  });
  afterEach(() => allow());

  test('it opens, says so, and what is done can be downloaded', async () => {
    const downloads = collectDownloads();
    renderPage(<DataManagement />, await study([8, 1, 90, 10]));
    expect(screen.getByRole('alert')).toHaveTextContent('Your progress is not being saved');
    await userEvent.click(
      within(screen.getByRole('alert')).getByRole('button', { name: 'Download a copy' }),
    );
    expect(downloads).toHaveLength(1);
    await press('Make a backup');
    expect(await screen.findByText(/The backup could not be made/)).toBeInTheDocument();
  });
});

test('what it has already said changes with the language too', async () => {
  const { speak } = renderPage(<DataManagement />, await study());
  await userEvent.upload(input(), jsonFile('[1, 2]'));
  expect(await screen.findByText(/there should be an object/)).toBeInTheDocument();
  speak('es');
  expect(screen.getByText(/tendría que haber un objeto/)).toBeInTheDocument();
});

test('it is in Spanish too', async () => {
  const progress = await study([8, 1, 90, 10]);
  renderPage(<DataManagement />, progress, 'es');
  expect(screen.getByRole('heading', { level: 1, name: 'Tus datos' })).toBeInTheDocument();
  await userEvent.upload(screen.getByLabelText(/^Elige un archivo/), jsonFile('{"profile":3}'));
  expect(await screen.findByText(/no se ha importado/)).toHaveTextContent('No ha cambiado nada.');
  await press('Eliminar todo…');
  expect(screen.getByRole('dialog', { name: '¿Eliminar todos tus datos?' })).toBeInTheDocument();
  await confirm('Eliminar todo');
  expect(await screen.findByText('Se ha eliminado todo.')).toBeInTheDocument();
  expect(progress.getAllProgress()).toEqual([]);
});
