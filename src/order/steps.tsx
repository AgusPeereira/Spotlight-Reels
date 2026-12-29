import { Link } from 'react-router';
import { site, type Pack } from '../config/site';
import { OTHER, type OrderData, type OrderErrors } from './orderData';
import { Check, Choices, TextField } from './fields';
import styles from './Order.module.css';

// Las preguntas de cada etapa (menos el pago, que está en PaymentStep.tsx)

export type StepProps = {
  data: OrderData;
  errors: OrderErrors;
  set: (changes: Partial<OrderData>) => void;
  pack: Pack;
};

const form = site.orderForm;

export function PlayerStep({ data, errors, set }: StepProps) {
  const toggleLeague = (league: string) =>
    set({
      leagues: data.leagues.includes(league)
        ? data.leagues.filter((l) => l !== league)
        : [...data.leagues, league],
    });

  return (
    <>
      <TextField id="playerName" label="Player’s full name" required value={data.playerName} error={errors.playerName} onChange={(playerName) => set({ playerName })} />
      <div className={styles.pair}>
        <TextField id="positions" label="Position(s)" required value={data.positions} error={errors.positions} onChange={(positions) => set({ positions })} />
        <TextField id="height" label="Height" value={data.height} onChange={(height) => set({ height })} />
      </div>
      <Choices id="foot" label="Dominant foot" options={form.feet} selected={[data.foot]} error={errors.foot} onToggle={(foot) => set({ foot })} />
      <TextField id="club" label="Current club or team" required value={data.club} error={errors.club} onChange={(club) => set({ club })} />
      <Choices id="leagues" label="League or level" hint="Choose all that apply." multiple options={form.leagues} selected={data.leagues} error={errors.leagues} onToggle={toggleLeague} />
      {data.leagues.includes(OTHER) && (
        <TextField id="leagueOther" label="Which league or level?" required value={data.leagueOther} error={errors.leagueOther} onChange={(leagueOther) => set({ leagueOther })} />
      )}
    </>
  );
}

export function VideoStep({ data, errors, set }: StepProps) {
  return (
    <>
      <Choices id="level" label="What level is the video for?" options={form.levels} selected={[data.level]} error={errors.level} onToggle={(level) => set({ level })} />

      {/* Solo si el video es para College */}
      {data.level === 'College' && (
        <>
          <Choices id="gradYear" label="Graduation year" options={form.gradYears} selected={[data.gradYear]} error={errors.gradYear} onToggle={(gradYear) => set({ gradYear })} />
          {data.gradYear === OTHER && (
            <TextField id="gradYearOther" label="Which year?" required value={data.gradYearOther} error={errors.gradYearOther} onChange={(gradYearOther) => set({ gradYearOther })} />
          )}
          <TextField id="highSchool" label="High school" value={data.highSchool} onChange={(highSchool) => set({ highSchool })} />
          <div className={styles.pair}>
            <TextField id="gpa" label="GPA" value={data.gpa} onChange={(gpa) => set({ gpa })} />
            <TextField id="testScore" label="SAT/ACT score" value={data.testScore} onChange={(testScore) => set({ testScore })} />
          </div>
        </>
      )}

      <h3 className={styles.groupTitle}>Contact info shown in the video</h3>
      <TextField id="cardEmail" label="Email for coaches" type="email" required hint="Coaches will see it in the video." value={data.cardEmail} error={errors.cardEmail} onChange={(cardEmail) => set({ cardEmail })} />
      <div className={styles.pair}>
        <TextField id="cardPhone" label="Phone" type="tel" required value={data.cardPhone} error={errors.cardPhone} onChange={(cardPhone) => set({ cardPhone })} />
        <TextField id="cardInstagram" label="Player’s Instagram" required value={data.cardInstagram} error={errors.cardInstagram} onChange={(cardInstagram) => set({ cardInstagram })} />
      </div>
    </>
  );
}

export function FootageStep({ data, errors, set, pack }: StepProps) {
  const today = new Date().toLocaleDateString('en-CA'); // formato AAAA-MM-DD
  return (
    <>
      <TextField id="footage" label="Link to game footage" required lines={3} hint="Hudl, Veo, YouTube, Google Drive or similar. One link per line." value={data.footage} error={errors.footage} onChange={(footage) => set({ footage })} />
      <TextField id="jerseys" label="Jersey number and color in each game" required lines={2} hint="For example: #10, white, vs. Tigers." value={data.jerseys} error={errors.jerseys} onChange={(jerseys) => set({ jerseys })} />
      <TextField id="plays" label="Must-include plays" lines={2} hint="Game and minute, if you have favorites." value={data.plays} onChange={(plays) => set({ plays })} />
      <TextField id="photos" label="Link to 3–5 photos of the player" required lines={2} hint="A shared Google Drive, iCloud or Dropbox folder works." value={data.photos} error={errors.photos} onChange={(photos) => set({ photos })} />
      <Check id="linksOpen" checked={data.linksOpen} error={errors.linksOpen} onChange={(linksOpen) => set({ linksOpen })}>
        I checked that all my links open for anyone.{' '}
        <span className={styles.docs}>
          To check: open each link in a private (incognito) window. It should open without signing in
          or asking for access.
        </span>
      </Check>
      {pack.hypeCut && (
        <TextField id="style" label="Hype Cut style preferences" lines={2} hint="Colors, mood, or a video you like." value={data.style} onChange={(style) => set({ style })} />
      )}
      <TextField id="deadline" label="Deadline, if any" type="date" min={today} value={data.deadline} onChange={(deadline) => set({ deadline })} />
    </>
  );
}

export function PermissionsStep({ data, errors, set }: StepProps) {
  // Si el jugador es menor, lo más común es que quien compra sea el padre o la madre
  const chooseAge = (under18: string) =>
    set({ under18, guardian: under18 === 'Yes' ? data.guardian || data.buyerName : '' });

  return (
    <>
      <TextField id="buyerName" label="Your full name" required hint="The person who is paying." autoComplete="name" value={data.buyerName} error={errors.buyerName} onChange={(buyerName) => set({ buyerName })} />
      <TextField id="buyerEmail" label="Your email" type="email" required hint="We send the finished videos here." autoComplete="email" value={data.buyerEmail} error={errors.buyerEmail} onChange={(buyerEmail) => set({ buyerEmail })} />

      <h3 className={styles.groupTitle}>Permissions</h3>
      <Choices id="under18" label="Is the player under 18?" options={['Yes', 'No']} selected={[data.under18]} error={errors.under18} onToggle={chooseAge} />
      {data.under18 === 'Yes' && (
        <TextField id="guardian" label="Parent or guardian’s full name" required value={data.guardian} error={errors.guardian} onChange={(guardian) => set({ guardian })} />
      )}
      <Choices
        id="portfolio"
        label="Can we share the finished videos?"
        hint={
          <>
            Your choice doesn’t change your order. See the{' '}
            <Link to="/media-release" target="_blank" className="text-link">
              Media Release
            </Link>
            .
          </>
        }
        options={form.portfolio}
        selected={[data.portfolio]}
        error={errors.portfolio}
        onToggle={(portfolio) => set({ portfolio })}
      />
      <Check id="agreement" checked={data.agreement} error={errors.agreement} onChange={(agreement) => set({ agreement })}>
        {form.agreement}{' '}
        <span className={styles.docs}>
          Read:{' '}
          <Link to="/terms" target="_blank" className="text-link">
            Terms of Service
          </Link>
          ,{' '}
          <Link to="/privacy" target="_blank" className="text-link">
            Privacy Policy
          </Link>
        </span>
      </Check>
      <Check id="rights" checked={data.rights} error={errors.rights} onChange={(rights) => set({ rights })}>
        {form.rights}
      </Check>
    </>
  );
}
