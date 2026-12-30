import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { useApp } from '../context/AppContext';
import { useStudentProgress } from '../context/StudentProgressContext';
import { Actions, Button, DangerButton } from '../progress/controls';
import { download, downloadProgress, readText } from '../progress/files';
import { Figures, Muted, Page } from '../progress/Page';
import { StorageError, type Backup } from '../progress/storage';
import { count, formatDate, formatDateTime } from '../progress/text';
import type { Language } from '../progress/types';
import { DataError, readExport, readJson } from '../progress/validation';
import { Dialog } from './Dialog';

const lessonsEn = count('completed lesson', 'completed lessons');
const lessonsEs = count('lección completada', 'lecciones completadas');

const texts = {
  en: {
    title: 'Your data',
    intro:
      'Your progress is kept only in this browser, on this device: nobody else receives it. Clearing the data of the browser deletes it, so keep a copy.',
    progress: 'Your progress',
    lessons: 'Completed lessons',
    email: 'Email address',
    since: 'Since',

    files: 'Copies in a file',
    exportHelp: 'The file has everything, and works in any other browser or device.',
    export: 'Download my progress',
    importHelp: 'A file is checked first and, if it is valid, it replaces what you have now.',
    chooseFile: 'Choose a file or drop it here',
    imported: (number: number) =>
      `${lessonsEn(number)} ${number === 1 ? 'has' : 'have'} been imported.`,
    notImported: (name: string, reason: string) =>
      `“${name}” was not imported: ${reason} Nothing has changed.`,

    backups: 'Backups in this browser',
    backupsHelp:
      'They are quick to restore, but clearing the data of the browser deletes them too.',
    noBackups: 'There are no backups.',
    contents: lessonsEn,
    backup: 'Make a backup',
    backedUp: 'The backup has been made.',
    notBackedUp: (reason: string) => `The backup could not be made: ${reason}`,
    unreadable: 'It cannot be read',
    restore: 'Restore',
    restoreIt: (date: string) => `Restore the backup of ${date}`,
    restored: (number: number) =>
      `${lessonsEn(number)} ${number === 1 ? 'has' : 'have'} been restored.`,
    notRestored: (reason: string) => `The backup was not restored: ${reason} Nothing has changed.`,
    delete: 'Delete',
    deleteIt: (date: string) => `Delete the backup of ${date}`,
    deleted: 'The backup has been deleted.',

    damaged: 'What could not be read',
    damagedHelp:
      'Some of what was stored is damaged. The rest of your progress is here, and that part is kept apart as it was, in case something can be recovered from it.',
    downloadDamaged: 'Download what could not be read',

    clear: 'Delete everything',
    clearHelp: 'The theme, the language and the accessibility settings are not touched.',
    askClear: 'Delete everything…',
    cleared: 'Everything has been deleted.',
    notCleared: (reason: string) => `It could not be deleted: ${reason}`,

    cancel: 'Cancel',
    replace: {
      title: 'Replace your progress?',
      detail: (now: number, then: number) =>
        `What you have now (${lessonsEn(now)}) will be replaced with what this copy has (${lessonsEn(then)}). In case you need it later, download your progress first.`,
      confirm: 'Replace',
    },
    deleteBackup: {
      title: 'Delete this backup?',
      detail: (date: string) => `It is the one of ${date}. It cannot be recovered.`,
      confirm: 'Delete',
    },
    clearAll: {
      title: 'Delete all your data?',
      detail: 'This goes away from this browser and cannot be recovered:',
      items: (completed: number, backups: number) => [
        `your progress: ${lessonsEn(completed)}, their achievements and when you studied`,
        'your profile, with the name and the email address',
        `${count('backup', 'backups')(backups)}, and any copy of data that could not be read`,
      ],
      confirm: 'Delete everything',
    },

    reasons: {
      json: 'it is not a JSON file.',
      version: (version: string) =>
        `its version is ${version}, which this application cannot read.`,
      changed: 'it is not as it was exported, so somebody has changed it or it is damaged.',
      value: (path: string, expected: string) =>
        `there should be ${expected}${path && ` in “${path}”`}.`,
      blocked: 'the browser does not let this page store anything.',
      full: 'there is no room left in the browser.',
      newer: 'your progress was saved by a newer version of the application. Reload the page.',
      unknown: 'the browser could not read it.',
    },
  },
  es: {
    title: 'Tus datos',
    intro:
      'Tu progreso se guarda solo en este navegador, en este dispositivo: nadie más lo recibe. Si borras los datos del navegador se borra también, así que guarda una copia.',
    progress: 'Tu progreso',
    lessons: 'Lecciones completadas',
    email: 'Correo',
    since: 'Desde el',

    files: 'Copias en un archivo',
    exportHelp: 'El archivo lo lleva todo y sirve en cualquier otro navegador o dispositivo.',
    export: 'Descargar mi progreso',
    importHelp: 'Primero se comprueba el archivo y, si vale, sustituye a lo que tienes ahora.',
    chooseFile: 'Elige un archivo o suéltalo aquí',
    imported: (number: number) =>
      number === 1
        ? 'Se ha importado 1 lección completada.'
        : `Se han importado ${lessonsEs(number)}.`,
    notImported: (name: string, reason: string) =>
      `«${name}» no se ha importado: ${reason} No ha cambiado nada.`,

    backups: 'Copias en este navegador',
    backupsHelp:
      'Se restauran enseguida, pero si borras los datos del navegador se borran también.',
    noBackups: 'No hay ninguna copia.',
    contents: lessonsEs,
    backup: 'Hacer una copia',
    backedUp: 'La copia está hecha.',
    notBackedUp: (reason: string) => `No se ha podido hacer la copia: ${reason}`,
    unreadable: 'No se puede leer',
    restore: 'Restaurar',
    restoreIt: (date: string) => `Restaurar la copia del ${date}`,
    restored: (number: number) =>
      number === 1
        ? 'Se ha restaurado 1 lección completada.'
        : `Se han restaurado ${lessonsEs(number)}.`,
    notRestored: (reason: string) => `La copia no se ha restaurado: ${reason} No ha cambiado nada.`,
    delete: 'Eliminar',
    deleteIt: (date: string) => `Eliminar la copia del ${date}`,
    deleted: 'La copia se ha eliminado.',

    damaged: 'Lo que no se ha podido leer',
    damagedHelp:
      'Una parte de lo que había guardado está dañada. El resto de tu progreso está aquí, y esa parte se conserva aparte tal como estaba, por si se puede recuperar algo.',
    downloadDamaged: 'Descargar lo que no se ha podido leer',

    clear: 'Eliminar todo',
    clearHelp: 'El tema, el idioma y los ajustes de accesibilidad no se tocan.',
    askClear: 'Eliminar todo…',
    cleared: 'Se ha eliminado todo.',
    notCleared: (reason: string) => `No se ha podido eliminar: ${reason}`,

    cancel: 'Cancelar',
    replace: {
      title: '¿Sustituir tu progreso?',
      detail: (now: number, then: number) =>
        `Lo que tienes ahora (${lessonsEs(now)}) se sustituirá por lo que tiene esta copia (${lessonsEs(then)}). Por si lo necesitas más adelante, descarga antes tu progreso.`,
      confirm: 'Sustituir',
    },
    deleteBackup: {
      title: '¿Eliminar esta copia?',
      detail: (date: string) => `Es la del ${date}. No se podrá recuperar.`,
      confirm: 'Eliminar',
    },
    clearAll: {
      title: '¿Eliminar todos tus datos?',
      detail: 'Desaparece de este navegador y no se podrá recuperar:',
      items: (completed: number, backups: number) => [
        `tu progreso: ${lessonsEs(completed)}, sus logros y cuándo estudiaste`,
        'tu perfil, con el nombre y el correo',
        `${count('copia', 'copias')(backups)}, y lo que se hubiera apartado por no poder leerse`,
      ],
      confirm: 'Eliminar todo',
    },

    reasons: {
      json: 'no es un archivo JSON.',
      version: (version: string) => `su versión es ${version}, y esta aplicación no la conoce.`,
      changed: 'no está como se exportó, así que alguien lo ha cambiado o está dañado.',
      value: (path: string, expected: string) =>
        `tendría que haber ${expected}${path && ` en «${path}»`}.`,
      blocked: 'el navegador no deja que esta página guarde nada.',
      full: 'no queda sitio en el navegador.',
      newer: 'tu progreso lo guardó una versión más nueva de la aplicación. Recarga la página.',
      unknown: 'el navegador no ha podido leerlo.',
    },
  },
};

/** Why something has not worked, in words. */
function explain(error: unknown, language: Language): string {
  const { reasons } = texts[language];
  if (error instanceof StorageError) return reasons[error.problem];
  if (!(error instanceof DataError)) return reasons.unknown;
  const { reason } = error;
  if (reason.kind === 'version') return reasons.version(String(reason.version));
  if (reason.kind === 'value') return reasons.value(reason.path, reason.expected[language]);
  return reasons[reason.kind];
}

/** The input covers it whole, so a click, the keyboard and dropping a file work without any code. */
const FileZone = styled.label`
  position: relative;
  padding: 2rem 1rem;
  border: 2px dashed ${({ theme }) => theme.colors.text.secondary};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${({ theme }) => theme.colors.background.surface};
  text-align: center;

  &:hover {
    background: ${({ theme }) => theme.colors.background.hover};
  }

  &:focus-within {
    outline: 3px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 2px;
  }

  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
`;

const Backups = styled.ul`
  list-style: none;

  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    padding: 0.75rem 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border.primary};
  }
`;

const Items = styled.ul`
  margin: 0.75rem 0;
  padding-left: 1.25rem;
`;

const Confirm = styled(Actions)`
  margin-top: 1.5rem;
`;

type Place = 'files' | 'backups' | 'clear';

/** A function and not a text, because the language can change while it is on the page. */
type Words = (text: (typeof texts)[Language], language: Language) => string;

interface Question {
  title: string;
  detail: ReactNode;
  confirm: string;
  action: () => Promise<void> | void;
}

export default function DataManagement() {
  const { language } = useApp().state;
  const text = texts[language];
  const {
    profile,
    exportProgress,
    importProgress,
    createBackup,
    listBackups,
    restoreBackup,
    deleteBackup,
    clearAllProgress,
    getAllProgress,
    getDamaged,
  } = useStudentProgress();
  const [message, setMessage] = useState<{ place: Place; words: Words } | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);

  const backups = listBackups();
  const damaged = getDamaged();
  const { lessonsCompleted } = profile;
  const hasLessons = getAllProgress().length > 0;

  const say = (place: Place, words: Words) => setMessage({ place, words });
  const status = (place: Place) => (
    <p role="status">{message?.place === place && message.words(text, language)}</p>
  );

  /** Replacing asks first, unless there are no lessons to lose. */
  const askToReplace = (lessons: number, action: Question['action']) => {
    if (!hasLessons) return action();
    const { title, confirm, detail } = text.replace;
    return setQuestion({ title, confirm, detail: detail(lessonsCompleted, lessons), action });
  };

  const importFile = async (file: File) => {
    const fail = (error: unknown) =>
      say('files', ({ notImported }, spoken) => notImported(file.name, explain(error, spoken)));
    try {
      const content = readJson(await readText(file));
      const lessons = readExport(content).progress.filter(({ completed }) => completed).length;
      await askToReplace(lessons, () =>
        importProgress(content).then(() => say('files', ({ imported }) => imported(lessons)), fail),
      );
    } catch (error) {
      fail(error);
    }
  };

  const makeBackup = () => {
    try {
      createBackup();
      say('backups', ({ backedUp }) => backedUp);
    } catch (error) {
      say('backups', ({ notBackedUp }, spoken) => notBackedUp(explain(error, spoken)));
    }
  };

  const askToRestore = ({ key, lessons }: Backup) =>
    askToReplace(lessons ?? 0, () =>
      restoreBackup(key).then(
        () => say('backups', ({ restored }) => restored(lessons ?? 0)),
        (error) => say('backups', ({ notRestored }, spoken) => notRestored(explain(error, spoken))),
      ),
    );

  const askToDelete = ({ key, date }: Backup) => {
    const { title, confirm, detail } = text.deleteBackup;
    setQuestion({
      title,
      confirm,
      detail: detail(formatDateTime(date, language)),
      action: () => {
        deleteBackup(key);
        say('backups', ({ deleted }) => deleted);
      },
    });
  };

  const askToClear = () => {
    const { title, confirm, detail, items } = text.clearAll;
    setQuestion({
      title,
      confirm,
      detail: (
        <>
          {detail}
          <Items>
            {items(lessonsCompleted, backups.length).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </Items>
        </>
      ),
      action: () =>
        clearAllProgress().then(
          () => say('clear', ({ cleared }) => cleared),
          (error) => say('clear', ({ notCleared }, spoken) => notCleared(explain(error, spoken))),
        ),
    });
  };

  return (
    <Page title={text.title} intro={text.intro}>
      <section aria-labelledby="progress">
        <h2 id="progress">{text.progress}</h2>
        <Figures>
          <div>
            <dt>{text.lessons}</dt>
            <dd>{lessonsCompleted}</dd>
          </div>
          {/* Until the first lesson nothing is stored, and the profile is a new one in each visit */}
          {hasLessons && (
            <div>
              <dt>{text.since}</dt>
              <dd>{formatDate(profile.createdAt, language)}</dd>
            </div>
          )}
          {profile.email && (
            <div>
              <dt>{text.email}</dt>
              <dd>{profile.email}</dd>
            </div>
          )}
        </Figures>
      </section>

      <section aria-labelledby="files">
        <h2 id="files">{text.files}</h2>
        <Muted>{text.exportHelp}</Muted>
        <Actions>
          <Button type="button" onClick={() => downloadProgress(exportProgress())}>
            {text.export}
          </Button>
        </Actions>
        <Muted id="import-help">{text.importHelp}</Muted>
        <FileZone>
          {text.chooseFile}
          <input
            id="import-file"
            type="file"
            accept=".json,application/json"
            aria-describedby="import-help"
            onChange={({ target }) => {
              const file = target.files?.[0];
              if (file) void importFile(file);
              // Otherwise choosing the same file again would not say anything
              target.value = '';
            }}
          />
        </FileZone>
        {status('files')}
      </section>

      <section aria-labelledby="backups">
        <h2 id="backups">{text.backups}</h2>
        <Muted>{text.backupsHelp}</Muted>
        <Actions>
          <Button type="button" onClick={makeBackup}>
            {text.backup}
          </Button>
        </Actions>
        {status('backups')}
        {backups.length === 0 ? (
          <p>{text.noBackups}</p>
        ) : (
          <Backups>
            {backups.map((backup) => {
              const date = formatDateTime(backup.date, language);
              return (
                <li key={backup.key}>
                  <div>
                    {date}
                    <Muted>
                      {backup.lessons === null ? text.unreadable : text.contents(backup.lessons)}
                      {backup.profile && `, ${backup.profile}`}
                    </Muted>
                  </div>
                  <Actions>
                    {backup.lessons !== null && (
                      <Button
                        type="button"
                        aria-label={text.restoreIt(date)}
                        onClick={() => askToRestore(backup)}
                      >
                        {text.restore}
                      </Button>
                    )}
                    <DangerButton
                      type="button"
                      aria-label={text.deleteIt(date)}
                      onClick={() => askToDelete(backup)}
                    >
                      {text.delete}
                    </DangerButton>
                  </Actions>
                </li>
              );
            })}
          </Backups>
        )}
      </section>

      {damaged.length > 0 && (
        <section aria-labelledby="damaged">
          <h2 id="damaged">{text.damaged}</h2>
          <p>{text.damagedHelp}</p>
          <Actions>
            <Button
              type="button"
              onClick={() => download('pointer-quest-damaged.txt', damaged.join('\n'))}
            >
              {text.downloadDamaged}
            </Button>
          </Actions>
        </section>
      )}

      <section aria-labelledby="clear">
        <h2 id="clear">{text.clear}</h2>
        <Muted>{text.clearHelp}</Muted>
        <Actions>
          <DangerButton type="button" onClick={askToClear}>
            {text.askClear}
          </DangerButton>
        </Actions>
        {status('clear')}
      </section>

      <Dialog
        title={question?.title ?? ''}
        isOpen={question !== null}
        onClose={() => setQuestion(null)}
      >
        <div>{question?.detail}</div>
        <Confirm>
          <Button type="button" onClick={() => setQuestion(null)}>
            {text.cancel}
          </Button>
          <DangerButton
            type="button"
            onClick={() => {
              setQuestion(null);
              void question?.action();
            }}
          >
            {question?.confirm}
          </DangerButton>
        </Confirm>
      </Dialog>
    </Page>
  );
}
