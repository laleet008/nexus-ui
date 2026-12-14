import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState, type SubmitEvent } from 'react';
import {
  Alert,
  Badge,
  Breadcrumbs,
  BreadcrumbItem,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  Combobox,
  Container,
  DateRangePicker,
  Divider,
  EmptyState,
  FormField,
  Grid,
  GridItem,
  Heading,
  HStack,
  Input,
  List,
  ListItem,
  NumberInput,
  Radio,
  RadioGroup,
  Step,
  Stepper,
  Switch,
  Text,
  Textarea,
  Timeline,
  TimelineItem,
  ToastProvider,
  useToast,
  VStack,
  type DateRange,
} from '../components';
import { CalendarIcon, CheckIcon, MailIcon, MapPinIcon, UsersIcon } from '../icons';
import styles from './examples.module.css';

const rooms = [
  {
    value: 'garden',
    label: 'Garden double',
    description: 'Queen bed, patio onto the garden',
    price: 145,
  },
  {
    value: 'loft',
    label: 'Loft suite',
    description: 'King bed, skylight and reading nook',
    price: 210,
  },
  { value: 'family', label: 'Family room', description: 'Two queen beds, sleeps four', price: 185 },
] as const;

type RoomValue = (typeof rooms)[number]['value'];

const countries = [
  'Australia',
  'Brazil',
  'Canada',
  'France',
  'Germany',
  'India',
  'Ireland',
  'Japan',
  'Kenya',
  'Mexico',
  'Netherlands',
  'Portugal',
  'Spain',
  'United Kingdom',
  'United States',
].map((country) => ({ value: country, label: country }));

const BREAKFAST = 18;
const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' });
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const today = new Date();
today.setHours(0, 0, 0, 0);
/** Some nights are already booked; they cannot be chosen. */
const booked = new Set(
  [3, 4, 11, 12, 13].map((offset) =>
    new Date(today.getTime() + offset * 86_400_000).toDateString(),
  ),
);

interface Booking {
  stay: DateRange;
  guests: number | null;
  room: RoomValue | null;
  breakfast: boolean;
  name: string;
  email: string;
  country: string | null;
  requests: string;
  card: string;
  expiry: string;
  saveCard: boolean;
  terms: boolean;
}

type Errors = Partial<Record<keyof Booking, string>>;

const steps = ['Your stay', 'Guest details', 'Payment', 'Review'] as const;

function nightsOf(stay: DateRange): number {
  if (!stay.start || !stay.end) return 0;
  return Math.round((stay.end.getTime() - stay.start.getTime()) / 86_400_000);
}

function validate(step: number, booking: Booking): Errors {
  const errors: Errors = {};
  if (step === 0) {
    if (nightsOf(booking.stay) < 1) errors.stay = 'Choose check-in and check-out dates.';
    if (!booking.guests) errors.guests = 'Enter the number of guests.';
    if (!booking.room) errors.room = 'Choose a room.';
    if (booking.room !== 'family' && (booking.guests ?? 0) > 2) {
      errors.guests = 'This room sleeps two. Choose the family room for more guests.';
    }
  }
  if (step === 1) {
    if (!booking.name.trim()) errors.name = 'Enter the lead guest’s name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(booking.email)) {
      errors.email = 'Enter an email address like name@example.com.';
    }
    if (!booking.country) errors.country = 'Choose a country.';
  }
  if (step === 2) {
    if (booking.card.replace(/\s/gu, '').length < 16)
      errors.card = 'Enter the 16-digit card number.';
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/u.test(booking.expiry))
      errors.expiry = 'Enter the expiry as MM/YY.';
    if (!booking.terms) errors.terms = 'Accept the booking terms to continue.';
  }
  return errors;
}

function Summary({ booking }: { booking: Booking }) {
  const room = rooms.find((item) => item.value === booking.room);
  const nights = nightsOf(booking.stay);
  const roomTotal = room ? room.price * nights : 0;
  const breakfastTotal = booking.breakfast ? BREAKFAST * nights * (booking.guests ?? 0) : 0;
  return (
    <Card as="aside" aria-labelledby="summary-heading" className={styles.summary}>
      <CardHeader
        title={<span id="summary-heading">Your booking</span>}
        description="Casa Azul, Lisbon"
      />
      <CardBody>
        <List aria-label="Booking details" density="compact">
          <ListItem
            start={<CalendarIcon />}
            description={nights > 0 ? `${String(nights)} nights` : 'Dates not chosen'}
          >
            {booking.stay.start && booking.stay.end
              ? `${dateFormat.format(booking.stay.start)} – ${dateFormat.format(booking.stay.end)}`
              : 'Choose dates'}
          </ListItem>
          <ListItem start={<UsersIcon />}>
            {booking.guests ? `${String(booking.guests)} guests` : 'Guests not set'}
          </ListItem>
          <ListItem start={<MapPinIcon />} end={room ? money.format(roomTotal) : undefined}>
            {room?.label ?? 'No room chosen'}
          </ListItem>
          {booking.breakfast && <ListItem end={money.format(breakfastTotal)}>Breakfast</ListItem>}
        </List>
      </CardBody>
      <CardFooter justify="between" divided>
        <Text weight="semibold">Total</Text>
        <Text weight="semibold" aria-live="polite">
          {money.format(roomTotal + breakfastTotal)}
        </Text>
      </CardFooter>
    </Card>
  );
}

function Flow() {
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [failedStep, setFailedStep] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<Booking>({
    stay: { start: null, end: null },
    guests: 2,
    room: null,
    breakfast: false,
    name: '',
    email: '',
    country: null,
    requests: '',
    card: '',
    expiry: '',
    saveCard: false,
    terms: false,
  });

  const update = <K extends keyof Booking>(key: K, value: Booking[K]) => {
    setBooking((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const focusFirstError = () => {
    requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    });
  };

  const goTo = (next: number) => {
    setStep(next);
    setErrors({});
    requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLElement>('h2')?.focus();
    });
  };

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(step, booking);
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      setFailedStep(step);
      focusFirstError();
      return;
    }
    setFailedStep(null);
    if (step < steps.length - 1) {
      goTo(step + 1);
      return;
    }
    setSubmitting(true);
    const reference = `NX-${String(Date.now()).slice(-5)}`;
    void toast
      .promise(new Promise<string>((resolve) => setTimeout(() => resolve(reference), 1200)), {
        loading: 'Confirming your booking…',
        success: (value) => `Booking ${value} confirmed`,
        error: 'We couldn’t confirm the booking. Try again.',
      })
      .then((value) => {
        setConfirmed(value);
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  if (confirmed) {
    return (
      <Card as="section" aria-labelledby="done-heading" padding="lg">
        <EmptyState
          icon={<CheckIcon />}
          title={<span id="done-heading">You’re booked in</span>}
          headingLevel={2}
          description={`Reference ${confirmed}. We’ve sent the details to ${booking.email}.`}
          actions={
            <Button
              variant="secondary"
              onClick={() => {
                setConfirmed(null);
                setStep(0);
              }}
            >
              Make another booking
            </Button>
          }
        />
        <CardBody>
          <Timeline aria-label="What happens next">
            <TimelineItem
              title="Confirmation email"
              time="Now"
              tone="success"
              icon={<MailIcon />}
            />
            <TimelineItem title="Check-in details" time="3 days before arrival" pending />
            <TimelineItem
              title="Arrival"
              time={booking.stay.start ? dateFormat.format(booking.stay.start) : ''}
            />
          </Timeline>
        </CardBody>
      </Card>
    );
  }

  const errorList = Object.values(errors).filter(Boolean);
  const isBooked = (date: Date) => booked.has(date.toDateString());

  return (
    <Grid columns={{ base: 1, lg: 3 }} gap="8" alignItems="start">
      <GridItem colSpan={{ base: 1, lg: 2 }}>
        <VStack gap="6" align="stretch">
          <Stepper aria-label="Booking steps" activeStep={step} onStepClick={goTo} linear>
            {steps.map((title, index) => (
              <Step key={title} title={title} status={failedStep === index ? 'error' : undefined} />
            ))}
          </Stepper>

          <Card as="section" padding="lg">
            <form ref={formRef} noValidate onSubmit={submit} className={styles.formSection}>
              <Heading level={2} size="xl" tabIndex={-1}>
                {steps[step]}
              </Heading>

              {errorList.length > 0 && (
                <Alert
                  tone="danger"
                  title={`Fix ${String(errorList.length)} ${errorList.length === 1 ? 'problem' : 'problems'} to continue`}
                >
                  <ul>
                    {errorList.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                </Alert>
              )}

              {step === 0 && (
                <>
                  <FormField
                    label="Dates"
                    description="Greyed-out nights are already booked."
                    error={errors.stay}
                    required
                  >
                    <DateRangePicker
                      value={booking.stay}
                      onValueChange={(stay) => {
                        update('stay', stay);
                      }}
                      min={today}
                      isDateDisabled={isBooked}
                      startLabel="Check-in"
                      endLabel="Check-out"
                      locale="en-GB"
                    />
                  </FormField>
                  <FormField label="Guests" error={errors.guests} required>
                    <NumberInput
                      value={booking.guests}
                      onValueChange={(guests) => {
                        update('guests', guests);
                      }}
                      min={1}
                      max={4}
                      clampOnBlur
                    />
                  </FormField>
                  <RadioGroup
                    label="Room"
                    variant="cards"
                    value={booking.room}
                    onValueChange={(room) => {
                      update('room', room as RoomValue);
                    }}
                    error={errors.room}
                    required
                  >
                    {rooms.map((room) => (
                      <Radio
                        key={room.value}
                        value={room.value}
                        description={room.description}
                        aside={`${money.format(room.price)} / night`}
                      >
                        {room.label}
                      </Radio>
                    ))}
                  </RadioGroup>
                  <Checkbox
                    checked={booking.breakfast}
                    onCheckedChange={(checked) => {
                      update('breakfast', checked);
                    }}
                    description={`${money.format(BREAKFAST)} per guest per night`}
                  >
                    Add breakfast
                  </Checkbox>
                </>
              )}

              {step === 1 && (
                <>
                  <FormField label="Full name" error={errors.name} required>
                    <Input
                      autoComplete="name"
                      value={booking.name}
                      onChange={(event) => {
                        update('name', event.target.value);
                      }}
                    />
                  </FormField>
                  <FormField
                    label="Email"
                    description="We send the confirmation here."
                    error={errors.email}
                    required
                  >
                    <Input
                      type="email"
                      autoComplete="email"
                      value={booking.email}
                      onChange={(event) => {
                        update('email', event.target.value);
                      }}
                    />
                  </FormField>
                  <FormField label="Country of residence" error={errors.country} required>
                    <Combobox
                      options={countries}
                      value={booking.country}
                      onValueChange={(country) => {
                        update('country', country);
                      }}
                      placeholder="Start typing…"
                    />
                  </FormField>
                  <FormField label="Special requests" necessityIndicator="optional">
                    <Textarea
                      value={booking.requests}
                      onChange={(event) => {
                        update('requests', event.target.value);
                      }}
                      maxLength={300}
                      rows={3}
                    />
                  </FormField>
                </>
              )}

              {step === 2 && (
                <>
                  <FormField label="Card number" error={errors.card} required>
                    <Input
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="1234 5678 9012 3456"
                      value={booking.card}
                      onChange={(event) => {
                        const digits = event.target.value.replace(/\D/gu, '').slice(0, 16);
                        update('card', digits.replace(/(\d{4})(?=\d)/gu, '$1 '));
                      }}
                    />
                  </FormField>
                  <FormField label="Expiry date" description="MM/YY" error={errors.expiry} required>
                    <Input
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      value={booking.expiry}
                      onChange={(event) => {
                        update('expiry', event.target.value.slice(0, 5));
                      }}
                    />
                  </FormField>
                  <Switch
                    checked={booking.saveCard}
                    onCheckedChange={(checked) => {
                      update('saveCard', checked);
                    }}
                    description="Only the last four digits are shown later."
                  >
                    Save this card for next time
                  </Switch>
                  <Checkbox
                    checked={booking.terms}
                    invalid={Boolean(errors.terms)}
                    aria-describedby={errors.terms ? 'terms-error' : undefined}
                    onCheckedChange={(checked) => {
                      update('terms', checked);
                    }}
                  >
                    I accept the booking and cancellation terms
                  </Checkbox>
                  {errors.terms && (
                    <Text id="terms-error" size="sm" tone="danger">
                      {errors.terms}
                    </Text>
                  )}
                </>
              )}

              {step === 3 && (
                <VStack gap="4" align="stretch">
                  <Text>
                    Check everything below, then confirm. You won’t be charged until check-in.
                  </Text>
                  <List aria-label="Guest" variant="bordered">
                    <ListItem description={booking.email}>{booking.name}</ListItem>
                    <ListItem description="Country">{booking.country}</ListItem>
                    <ListItem description="Card" end={<Badge tone="success">Verified</Badge>}>
                      •••• {booking.card.slice(-4)}
                    </ListItem>
                    {booking.requests && (
                      <ListItem description="Requests">{booking.requests}</ListItem>
                    )}
                  </List>
                </VStack>
              )}

              <Divider />
              <HStack justify="between" wrap gap="3">
                <Button
                  variant="ghost"
                  disabled={step === 0 || submitting}
                  onClick={() => {
                    goTo(step - 1);
                  }}
                >
                  Back
                </Button>
                <Button type="submit" loading={submitting} loadingText="Confirming…">
                  {step === steps.length - 1 ? 'Confirm booking' : 'Continue'}
                </Button>
              </HStack>
            </form>
          </Card>
        </VStack>
      </GridItem>
      <Summary booking={booking} />
    </Grid>
  );
}

const meta = {
  title: 'Examples/Booking flow',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A four-step hotel booking built only from Nexus UI: Stepper, DateRangePicker with booked nights disabled, NumberInput, RadioGroup cards, Combobox, validation with an error summary and focus on the first invalid field, a live price summary, and a promise Toast on confirmation.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BookingFlow: Story = {
  name: 'Booking flow',
  render: () => (
    <ToastProvider>
      <div className={styles.page}>
        <Container size="xl">
          <VStack gap="6" align="stretch">
            <Breadcrumbs>
              <BreadcrumbItem href="#home">Home</BreadcrumbItem>
              <BreadcrumbItem href="#lisbon">Lisbon</BreadcrumbItem>
              <BreadcrumbItem current>Casa Azul</BreadcrumbItem>
            </Breadcrumbs>
            <Heading level={1} size="3xl">
              Book Casa Azul
            </Heading>
            <Flow />
          </VStack>
        </Container>
      </div>
    </ToastProvider>
  ),
};
