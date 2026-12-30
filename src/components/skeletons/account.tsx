import type { PagePreview } from "@/lib/page-preview";
import AdminTabs from "../AdminTabs";
import Arrow from "../Arrow";
import { AccountHead, AskHead, LoginHead } from "../PageHeads";
import { ArticleCards, QuestionCards } from "./cards";
import { CardRows } from "./lists";
import { Bar, ChipBar, Dot, Lines, Repeat, Waiting } from "./parts";

/** Everything with a person behind it: signing in, asking, accounts, public profiles. */

const PAGE = "mx-auto w-full gutter pt-6 pb-12";

export function LoginScreen() {
  return (
    <div className="mx-auto max-w-sm px-4 pt-10 pb-12 sm:px-8">
      <LoginHead />
      <Waiting className="flex flex-col gap-4">
        <span className="btn-ghost w-full">
          <Bar w="10rem" />
        </span>
        <span className="btn-ghost w-full">
          <Bar w="10rem" />
        </span>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>
        <span className="field" />
        <span className="btn-ghost w-full">
          <Bar w="9rem" />
        </span>
      </Waiting>
    </div>
  );
}

export function AskScreen() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-6 pb-16 sm:px-6">
      <AskHead />
      <Waiting className="card p-0!">
        <div className="flex items-center gap-3 p-4 sm:p-5">
          <Dot className="h-10 w-10" />
          <div>
            <p className="font-semibold">
              <Bar w="9rem" />
            </p>
            <span className="mt-1 block">
              <ChipBar w="7.6rem" />
            </span>
          </div>
        </div>
        <div className="px-4 sm:px-5">
          <p className="py-1 text-xl font-normal text-muted">What&apos;s your question?</p>
          <div className="h-[10.3rem] max-sm:h-[10.75rem]" />
        </div>
        <div className="mt-4 space-y-4 border-t border-border p-4 sm:p-5">
          <div>
            <p className="mb-1.5 text-sm font-medium text-fg">Tags</p>
            <span className="field block w-full" />
          </div>
          <span className="btn-ghost w-full">
            <Bar w="7rem" />
          </span>
        </div>
      </Waiting>
    </div>
  );
}

export function AccountScreen() {
  return (
    <div className={PAGE}>
      <AccountHead />
      <Waiting>
        <div className="card flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Dot className="h-14 w-14" />
            <div>
              <p className="font-display text-xl leading-tight">
                <Bar w="9rem" />
              </p>
              <p className="text-sm">
                <Bar w="8rem" />
              </p>
              <p className="text-sm">
                <Bar w="10rem" />
              </p>
              <p className="text-sm">
                <Bar w="9rem" />
              </p>
            </div>
          </div>
          <span className="btn-ghost max-sm:w-full">Edit profile</span>
        </div>
      </Waiting>
      <h2 className="section-title mt-10 mb-4">Notifications</h2>
      <Waiting className="flex flex-col gap-2">
        <Repeat times={6}>
          <div className="card">
            <p className="text-sm">
              <Bar w="13rem" />
            </p>
            <p className="mt-0.5 text-sm">
              <Bar w="18rem" />
            </p>
            <p className="mt-1 text-xs">
              <Bar w="3rem" />
            </p>
          </div>
        </Repeat>
      </Waiting>
    </div>
  );
}

export function WelcomeScreen() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-12 sm:px-8">
      <h1 className="mb-2 page-title">Welcome!</h1>
      <p className="mb-8 text-sm text-muted">
        <Lines lines={2} />
      </p>
      <Waiting className="flex flex-col gap-8">
        <div className="card flex items-center gap-4">
          <Dot className="h-16 w-16" />
          <Bar w="9rem" />
        </div>
        <Repeat times={2}>
          <div className="card">
            <p className="mb-3 text-lg font-semibold">
              <Bar w="8rem" />
            </p>
            <span className="field block w-full" />
          </div>
        </Repeat>
      </Waiting>
    </div>
  );
}

/** The admin's two pages. Their tab bar is the real one, so it stays put and stays lit. */
function AdminScreen({ title, rows }: { title: string; rows: number }) {
  return (
    <div className={PAGE}>
      <AdminTabs />
      <h1 className="mb-2 page-title">{title}</h1>
      <p className="mb-8 text-muted">
        <Bar w="min(40rem, 90%)" />
      </p>
      <Waiting className="flex flex-col gap-3">
        <Repeat times={rows}>
          <div className="card flex items-center gap-4">
            <Dot className="h-10 w-10" />
            <div className="min-w-0 flex-1">
              <p>
                <Bar w="10rem" />
              </p>
              <p className="text-xs">
                <Bar w="14rem" />
              </p>
            </div>
          </div>
        </Repeat>
      </Waiting>
    </div>
  );
}
export const AdminQuestionsScreen = () => <AdminScreen title="Review questions" rows={1} />;
export const AdminUsersScreen = () => <AdminScreen title="Registered users" rows={8} />;

export function ProfileScreen({ preview }: { preview: PagePreview }) {
  return (
    <div className={PAGE}>
      <Waiting>
        <div className="card flex items-center gap-5">
          <span className="about-photo">
            <Dot className="h-full w-full" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[1.7rem] font-bold leading-tight text-fg">
              {preview.title ?? <Bar w="11rem" />}
            </p>
            <p className="mt-1 text-sm">
              <Bar w="8rem" />
            </p>
            <p className="text-sm">
              <Bar w="10rem" />
            </p>
          </div>
        </div>
        <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-4">
          {["Articles", "Tutorials", "Q&A"].map((label) => (
            <div key={label} className="card flex flex-col items-center gap-1 px-2! py-6">
              <span className="font-display text-3xl font-bold">
                <Bar w="2.4rem" />
              </span>
              <span className="text-sm text-muted">{label}</span>
            </div>
          ))}
        </div>
      </Waiting>
    </div>
  );
}

/** What a member has written, asked or answered: a way back, a title, the list. */
function ProfileList({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={PAGE}>
      <span className="back-link"><Arrow to="left" />Back to profile</span>
      <header className="mb-8 mt-4">
        <h1 className="page-title">
          {title} <Bar w="7em" />
        </h1>
      </header>
      {children}
    </div>
  );
}
export const ProfileArticlesScreen = () => (
  <ProfileList title="Articles by">
    <ArticleCards count={9} />
  </ProfileList>
);
export const ProfileTutorialsScreen = () => (
  <ProfileList title="Tutorials by">
    <Waiting className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Repeat times={6}>
        <div className="card flex flex-col gap-1">
          <p className="font-semibold">
            <Bar w="60%" />
          </p>
          <p className="text-sm">
            <Bar w="5rem" />
          </p>
        </div>
      </Repeat>
    </Waiting>
  </ProfileList>
);
export const ProfileAskedScreen = () => (
  <ProfileList title="Questions asked by">
    <QuestionCards count={6} cols="" />
  </ProfileList>
);
export const ProfileAnsweredScreen = () => (
  <ProfileList title="Answers by">
    <CardRows count={8} />
  </ProfileList>
);
export function ProfileTrackScreen({ preview }: { preview: PagePreview }) {
  return (
    <div className={PAGE}>
      <span className="back-link"><Arrow to="left" />Back to tutorials</span>
      <header className="mb-8 mt-4">
        <h1 className="page-title">{preview.title ?? <Bar w="7em" />}</h1>
        <p className="mt-2 text-muted">
          <Bar w="15rem" />
        </p>
      </header>
      <CardRows count={9} />
    </div>
  );
}
