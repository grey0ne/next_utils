'use client'
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import {
    Building2, Car, ChevronRight, ClipboardList, LogOut, Menu as MenuIcon, Moon, MoreHorizontal, Pencil, Phone, Plus,
    Search, Sun, Trash2, UserRound, Users, BookOpen, Headset, ArrowLeftRight,
} from 'lucide-react';
import { useNotifications } from '@/next_utils/notifications/NotificationsContext';
import { Alert } from '@/next_utils/ui/components/Alert';
import { Badge, CountBadge } from '@/next_utils/ui/components/Badge';
import { Button, IconButton } from '@/next_utils/ui/components/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/next_utils/ui/components/Card';
import { ConfirmButton } from '@/next_utils/ui/components/ConfirmButton';
import { EmptyState } from '@/next_utils/ui/components/EmptyState';
import { Loader } from '@/next_utils/ui/components/Loader';
import { ModalForm } from '@/next_utils/ui/components/Modal';
import {
    DropdownMenu, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, Sheet, Tabs, Tooltip,
} from '@/next_utils/ui/components/Overlays';
import { Container, PageHeader, SectionHeader, Separator } from '@/next_utils/ui/components/PageHeader';
import { EmptyRow, Table, TBody, Td, Th, THead, Tr } from '@/next_utils/ui/components/Table';
import { Skeleton } from '@/next_utils/ui/components/Spinner';
import { Input } from '@/next_utils/ui/fields/Field';
import { Checkbox, Switch } from '@/next_utils/ui/fields/Checkbox';
import { ComboboxField, MultiComboboxField, Select } from '@/next_utils/ui/fields/Select';
import { ControlledDateField, ControlledSelectField, ControlledTextField } from '@/next_utils/ui/fields/Controlled';

const NAV = [
    { label: 'Overview', active: true },
    { label: 'Projects' },
    { label: 'People' },
    { label: 'Assets' },
    { label: 'Requests', count: 4 },
    { label: 'Calendar' },
    { label: 'Inbox', count: 2 },
];

const TEAMS = [
    { value: 1, title: 'Design' },
    { value: 2, title: 'Engineering' },
    { value: 3, title: 'Marketing' },
];

const ITEMS = Array.from({ length: 40 }, (_, index) => ({ value: index + 1, title: `Item ${index + 1}` }));

function DemoHeader({ dark, onToggleDark }: { dark: boolean, onToggleDark: () => void }) {
    const [menuOpen, setMenuOpen] = useState(false);
    return (
        <header className="sticky top-0 z-40 border-b bg-card/80 backdrop-blur-md">
            <Container className="flex h-16 items-center gap-4">
                <div className="flex min-w-0 items-center gap-2">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <Building2 className="size-4" />
                    </div>
                    <span className="truncate font-semibold">Acme Workspace</span>
                    <Tooltip content="Switch workspace">
                        <IconButton aria-label="Switch workspace" size="sm"><ArrowLeftRight /></IconButton>
                    </Tooltip>
                </div>
                <nav className="hidden flex-1 items-center gap-1 lg:flex">
                    {NAV.map((item) => (
                        <a
                            key={item.label}
                            href="#"
                            className={
                                'flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors ' +
                                (item.active ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground')
                            }
                        >
                            {item.label}
                            <CountBadge count={item.count} />
                        </a>
                    ))}
                </nav>
                <div className="ml-auto flex items-center gap-1">
                    <Tooltip content={dark ? 'Light theme' : 'Dark theme'}>
                        <IconButton aria-label="Theme" onClick={onToggleDark}>{dark ? <Sun /> : <Moon />}</IconButton>
                    </Tooltip>
                    <DropdownMenu trigger={(
                        <button type="button" className="hidden cursor-pointer items-center gap-2 rounded-full p-0.5 pr-3 hover:bg-accent sm:flex">
                            <span className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary-soft-foreground">JD</span>
                            <span className="text-sm font-medium">Jane</span>
                        </button>
                    )}>
                        <DropdownMenuLabel>jane@example.com</DropdownMenuLabel>
                        <DropdownMenuItem><UserRound />Profile</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem tone="danger"><LogOut />Log out</DropdownMenuItem>
                    </DropdownMenu>
                    <IconButton aria-label="Menu" className="lg:hidden" onClick={() => setMenuOpen(true)}><MenuIcon /></IconButton>
                </div>
            </Container>
            <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Acme Workspace">
                <nav className="flex flex-col gap-0.5">
                    {NAV.map((item) => (
                        <a key={item.label} href="#" className="flex h-11 items-center justify-between rounded-lg px-3 text-sm font-medium hover:bg-accent">
                            {item.label}
                            <CountBadge count={item.count} />
                        </a>
                    ))}
                </nav>
                <Separator className="my-2" />
                <a href="#" className="flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-accent">
                    <UserRound className="size-4 text-muted-foreground" />Profile
                </a>
                <button type="button" className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-danger hover:bg-accent">
                    <LogOut className="size-4" />Log out
                </button>
            </Sheet>
        </header>
    );
}

function Section({ title, description, children }: { title: string, description?: string, children: React.ReactNode }) {
    return (
        <section className="space-y-4">
            <div>
                <h2 className="text-lg font-semibold">{title}</h2>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            {children}
        </section>
    );
}

function Tile({ icon, title, description, count }: { icon: React.ReactNode, title: string, description: string, count?: number }) {
    return (
        <a href="#" className="group block">
            <Card interactive className="h-full p-5">
                <div className="flex items-start justify-between">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground [&_svg]:size-5">
                        {icon}
                    </div>
                    <CountBadge count={count} />
                </div>
                <div className="mt-4 flex items-center gap-1 font-semibold">
                    {title}
                    <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </Card>
        </a>
    );
}

function PersonRow({ name, flats, phone, linked }: { name: string, flats: string, phone: string, linked: boolean }) {
    return (
        <Card interactive className="flex items-center gap-4 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                {name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-medium">{name}</span>
                    {linked ? <Badge tone="success">Active</Badge> : <Badge>Invited</Badge>}
                </div>
                <div className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span>{flats}</span>
                    <span className="inline-flex items-center gap-1"><Phone className="size-3.5" />{phone}</span>
                </div>
            </div>
            <DropdownMenu trigger={<IconButton aria-label="Actions"><MoreHorizontal /></IconButton>}>
                <DropdownMenuItem><Pencil />Edit</DropdownMenuItem>
                <DropdownMenuItem tone="danger"><Trash2 />Delete</DropdownMenuItem>
            </DropdownMenu>
        </Card>
    );
}

function DemoRequestForm({ onClose }: { onClose: () => void }) {
    const [open, setOpen] = useState(true);
    const methods = useForm<any>({ defaultValues: { number_plate: '', expected_date: '', building: null, comment: '' } });
    const { showNotification } = useNotifications();
    const submit = methods.handleSubmit(async () => {
        await new Promise((resolve) => setTimeout(resolve, 800));
        showNotification('Example server error: this slot is already booked');
        setOpen(false);
    });
    return (
        <FormProvider {...methods}>
            <ModalForm
                open={open}
                onClose={() => setOpen(false)}
                onClosed={onClose}
                title="New request"
                description="The team will see it on the selected day"
                size="sm"
                onSubmit={submit}
                footer={(
                    <>
                        <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button type="submit" loading={methods.formState.isSubmitting}>Create</Button>
                    </>
                )}
            >
                <ControlledTextField name="number_plate" label="Title" placeholder="Short summary" required />
                <ControlledDateField name="expected_date" label="Date" required />
                <ControlledSelectField name="building" label="Team" options={TEAMS} required />
                <ControlledTextField name="comment" label="Comment" rows={3} hint="Anything the team should know" />
            </ModalForm>
        </FormProvider>
    );
}

export function UiKitShowcase() {
    const [dark, setDark] = useState(false);
    const [tab, setTab] = useState('open');
    const [requestFormOpen, setRequestFormOpen] = useState(false);
    const [checked, setChecked] = useState(true);
    const [switched, setSwitched] = useState(false);
    const [team, setTeam] = useState<string | number | null>(1);
    const [item, setItem] = useState<string | number | null>(null);
    const [items, setItems] = useState<(string | number)[]>([3, 12]);
    const { showNotification } = useNotifications();

    return (
        <div className={dark ? 'dark' : ''}>
            <div className="min-h-dvh bg-background text-foreground">
                <DemoHeader dark={dark} onToggleDark={() => setDark(!dark)} />
                <Container className="space-y-12 py-8">
                    <PageHeader
                        back={<a href="#" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronRight className="size-4 rotate-180" />All projects</a>}
                        title="Website redesign"
                        description="Design team · 24 tasks"
                        actions={(
                            <>
                                <Button variant="outline"><Pencil />Edit</Button>
                                <Button><Plus />Add task</Button>
                            </>
                        )}
                    />

                    <Section title="Tiles" description="Sections of the home page">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <Tile icon={<ClipboardList />} title="My requests" description="Report a problem to the team" />
                            <Tile icon={<Car />} title="Bookings" description="Book a slot for a visit or delivery" />
                            <Tile icon={<BookOpen />} title="Knowledge base" description="Rules, contacts and useful articles" />
                            <Tile icon={<Headset />} title="Support" description="Open requests, replies and closing" count={4} />
                            <Tile icon={<Users />} title="People" description="Member cards and linked accounts" />
                            <Tile icon={<Building2 />} title="Settings" description="Workspace, teams and projects" />
                        </div>
                    </Section>

                    <Section title="List with filters">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <Tabs
                                value={tab}
                                onChange={setTab}
                                items={[
                                    { value: 'open', label: 'Open', count: 4 },
                                    { value: 'closed', label: 'Closed' },
                                    { value: 'all', label: 'All' },
                                ]}
                            />
                            <Input placeholder="Search by name or email" startIcon={<Search />} containerClassName="sm:w-72" />
                        </div>
                        <div className="flex flex-col gap-3">
                            <PersonRow name="Maria Ivanova" flats="Design · Website redesign" phone="+1 555 0100" linked />
                            <PersonRow name="Alex Smith" flats="Engineering · API · Mobile app" phone="+1 555 0101" linked={false} />
                        </div>
                    </Section>

                    <Section title="Card">
                        <Card className="max-w-2xl">
                            <CardHeader
                                title="Login page shows a blank screen"
                                description="Website redesign · Dec 3, 14:20"
                                action={<Badge tone="warning">Open</Badge>}
                            />
                            <CardContent>
                                <p className="text-sm leading-6">
                                    After the last deploy the login page stays blank on Safari. Other browsers work fine.
                                </p>
                                <div className="mt-4 rounded-lg bg-muted p-3 text-sm">
                                    <p className="font-medium">Support team</p>
                                    <p className="mt-1 text-muted-foreground">We are on it, the fix ships tomorrow.</p>
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button variant="outline" size="sm">Reply</Button>
                                <ConfirmButton variant="ghost" size="sm" onConfirm={() => undefined} confirmText="Close the request? The author will see it closed.">
                                    Close
                                </ConfirmButton>
                            </CardFooter>
                        </Card>
                    </Section>

                    <Section title="Buttons and badges">
                        <div className="flex flex-wrap items-center gap-2">
                            <Button>Save</Button>
                            <Button variant="secondary">Secondary</Button>
                            <Button variant="outline">Outline</Button>
                            <Button variant="ghost">Ghost</Button>
                            <Button variant="danger">Delete</Button>
                            <Button variant="danger-soft"><Trash2 />Delete</Button>
                            <Button variant="link">Link</Button>
                            <Button loading>Saving</Button>
                            <Button disabled>Disabled</Button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button size="sm">Small</Button>
                            <Button size="md">Medium</Button>
                            <Button size="lg">Large</Button>
                            <IconButton aria-label="Edit" variant="outline"><Pencil /></IconButton>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge>Neutral</Badge>
                            <Badge tone="primary">Manager</Badge>
                            <Badge tone="success">Approved</Badge>
                            <Badge tone="warning">Pending</Badge>
                            <Badge tone="danger">Rejected</Badge>
                            <Badge tone="info">Info</Badge>
                        </div>
                    </Section>

                    <Section title="Messages">
                        <div className="grid gap-3 md:grid-cols-2">
                            <Alert tone="info" title="Request sent">A manager will review it soon.</Alert>
                            <Alert tone="success">The phone is linked to your account.</Alert>
                            <Alert tone="warning" title="No projects">Add a project so that people can join it.</Alert>
                            <Alert tone="danger">Could not log in.</Alert>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button variant="outline" onClick={() => showNotification('Could not save: the name is already taken')}>
                                Show an error notification
                            </Button>
                        </div>
                    </Section>

                    <Section title="Form fields">
                        <Card className="max-w-2xl">
                            <CardContent className="grid gap-4 sm:grid-cols-2">
                                <Input label="Name" placeholder="Jane" required />
                                <Input label="Phone" placeholder="+1…" hint="Shown to your team only" />
                                <Input label="Email" defaultValue="jane@" error="Invalid email" />
                                <Select label="Team" options={TEAMS} value={team} onChange={setTeam} />
                                <ComboboxField label="Item" options={ITEMS} value={item} onChange={setItem} />
                                <MultiComboboxField label="Items" options={ITEMS} value={items} onChange={setItems} />
                                <Checkbox checked={checked} onChange={setChecked} label="Private" description="Visible to the team only" />
                                <Checkbox checked={false} indeterminate onChange={() => undefined} label="Some permissions" description="Indeterminate state of a group" />
                                <Switch checked={switched} onChange={setSwitched} label="Email notifications" />
                            </CardContent>
                            <CardFooter className="justify-end">
                                <Button variant="ghost">Cancel</Button>
                                <Button onClick={() => setRequestFormOpen(true)}>Open the form in a dialog</Button>
                            </CardFooter>
                        </Card>
                    </Section>

                    <Section title="Table">
                        <SectionHeader
                            title="Members"
                            hint="Section header with a hint and an action; the table scrolls horizontally on narrow screens"
                            action={<Button size="sm" variant="outline"><Plus />Invite</Button>}
                        />
                        <Table>
                            <THead>
                                <Tr><Th>Name</Th><Th>Team</Th><Th>Role</Th><Th className="text-right">Tasks</Th></Tr>
                            </THead>
                            <TBody>
                                <Tr onClick={() => undefined}><Td className="font-medium">Maria Ivanova</Td><Td>Design</Td><Td><Badge tone="primary">Manager</Badge></Td><Td className="text-right tabular-nums">12</Td></Tr>
                                <Tr onClick={() => undefined} selected><Td className="font-medium">Alex Smith</Td><Td>Engineering</Td><Td><Badge>Member</Badge></Td><Td className="text-right tabular-nums">7</Td></Tr>
                                <EmptyRow colSpan={4}>No more members</EmptyRow>
                            </TBody>
                        </Table>
                    </Section>

                    <Section title="Empty and loading states">
                        <div className="grid gap-4 md:grid-cols-2">
                            <EmptyState
                                icon={<Car />}
                                title="No requests yet"
                                description="Create a request and the team will pick it up"
                                action={<Button size="sm" onClick={() => setRequestFormOpen(true)}><Plus />New request</Button>}
                            />
                            <Card className="space-y-3 p-5">
                                <Skeleton className="h-5 w-1/2" />
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-4 w-2/3" />
                                <Loader isLoading />
                            </Card>
                        </div>
                    </Section>
                </Container>
                {requestFormOpen && <DemoRequestForm onClose={() => setRequestFormOpen(false)} />}
            </div>
        </div>
    );
}
