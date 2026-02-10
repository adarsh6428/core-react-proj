import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Chip } from '@/components/chip'

import { Table } from './table'
import type { Column, SortState, TableProps } from './table'
import type { TableRowData } from './table-row'

// ── Sample data ───────────────────────────────────────────────

interface User extends TableRowData {
    id: string
    name: string
    email: string
    role: string
    status: string
    age: number
    children?: User[]
}

const users: User[] = [
    {
        id: '1',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'Admin',
        status: 'Active',
        age: 32,
    },
    {
        id: '2',
        name: 'Bob Smith',
        email: 'bob@example.com',
        role: 'Editor',
        status: 'Active',
        age: 28,
    },
    {
        id: '3',
        name: 'Charlie Brown',
        email: 'charlie@example.com',
        role: 'Viewer',
        status: 'Inactive',
        age: 45,
    },
    {
        id: '4',
        name: 'Diana Prince',
        email: 'diana@example.com',
        role: 'Admin',
        status: 'Active',
        age: 30,
    },
    {
        id: '5',
        name: 'Edward Norton',
        email: 'edward@example.com',
        role: 'Editor',
        status: 'Inactive',
        age: 52,
    },
    {
        id: '6',
        name: 'Fiona Apple',
        email: 'fiona@example.com',
        role: 'Viewer',
        status: 'Active',
        age: 27,
    },
    {
        id: '7',
        name: 'George Lucas',
        email: 'george@example.com',
        role: 'Admin',
        status: 'Active',
        age: 38,
    },
    {
        id: '8',
        name: 'Hannah Montana',
        email: 'hannah@example.com',
        role: 'Editor',
        status: 'Active',
        age: 24,
    },
]

const columns: Column<User>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'email', header: 'Email', sortable: true },
    {
        key: 'role',
        header: 'Role',
        sortable: true,
        render: (value: User[keyof User]) => (
            <Chip color={value === 'Admin' ? 'primary' : 'default'} size="sm">
                {String(value)}
            </Chip>
        ),
    },
    {
        key: 'status',
        header: 'Status',
        render: (value: User[keyof User]) => (
            <span
                className={
                    value === 'Active'
                        ? 'text-success'
                        : 'text-muted-foreground'
                }
            >
                {String(value)}
            </span>
        ),
    },
    { key: 'age', header: 'Age', sortable: true, align: 'right' },
]

// ── Shared args for typed stories ─────────────────────────────

const baseArgs: TableProps<User> = {
    columns,
    data: users,
    rowKey: 'id',
}

// ── Meta ──────────────────────────────────────────────────────

const meta: Meta<TableProps<User>> = {
    title: 'Components/Table',
    component: Table as React.ComponentType<TableProps<User>>,
    tags: ['autodocs'],
    parameters: {
        docs: {
            description: {
                component:
                    'A fully responsive table component that automatically adapts to mobile, tablet, and desktop layouts. All stories demonstrate responsive behavior - try resizing your browser to see the table transform between card and table layouts.',
            },
        },
    },
    argTypes: {
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        variant: {
            control: 'select',
            options: ['default', 'striped', 'bordered'],
        },
        selectionMode: {
            control: 'select',
            options: ['none', 'single', 'multiple'],
        },
        loading: { control: 'boolean' },
        expandable: { control: 'boolean' },
    },
}

export default meta
type Story = StoryObj<TableProps<User>>

// ── Stories ───────────────────────────────────────────────────

export const Default: Story = {
    args: { ...baseArgs },
}

export const Striped: Story = {
    args: { ...baseArgs, variant: 'striped' },
}

export const Bordered: Story = {
    args: { ...baseArgs, variant: 'bordered' },
}

export const SmallSize: Story = {
    args: { ...baseArgs, size: 'sm' },
}

export const LargeSize: Story = {
    args: { ...baseArgs, size: 'lg' },
}

export const WithSorting: Story = {
    args: {
        ...baseArgs,
        defaultSortBy: { key: 'name', direction: 'asc' },
    },
    parameters: {
        docs: {
            description: {
                story: 'Click on sortable column headers to sort. Toggles between ascending and descending.',
            },
        },
    },
}

export const ControlledSorting: Story = {
    args: { ...baseArgs },
    render: () => {
        const [sort, setSort] = useState<SortState<User>>({
            key: 'name',
            direction: 'asc',
        })

        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Sort: <code>{sort.key}</code> {sort.direction}
                </p>
                <Table
                    columns={columns}
                    data={users}
                    rowKey="id"
                    sortBy={sort}
                    onSortChange={setSort}
                />
            </div>
        )
    },
}

export const SingleSelect: Story = {
    args: { ...baseArgs },
    render: () => {
        const [selected, setSelected] = useState<string[]>([])

        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Selected: <code>{selected.join(', ') || 'none'}</code>
                </p>
                <Table
                    columns={columns}
                    data={users}
                    rowKey="id"
                    selectionMode="single"
                    selectedKeys={selected}
                    onSelectionChange={setSelected}
                />
            </div>
        )
    },
}

export const MultiSelect: Story = {
    args: { ...baseArgs },
    render: () => {
        const [selected, setSelected] = useState<string[]>([])

        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Selected: <code>{selected.join(', ') || 'none'}</code>
                </p>
                <Table
                    columns={columns}
                    data={users}
                    rowKey="id"
                    selectionMode="multiple"
                    selectedKeys={selected}
                    onSelectionChange={setSelected}
                />
            </div>
        )
    },
}

export const WithPagination: Story = {
    args: {
        ...baseArgs,
        pagination: {
            pageSize: 3,
            pageSizeOptions: [3, 5, 10],
        },
    },
}

export const Loading: Story = {
    args: { ...baseArgs, loading: true },
}

export const Empty: Story = {
    args: {
        ...baseArgs,
        data: [],
    },
}

export const CustomEmptyState: Story = {
    args: {
        ...baseArgs,
        data: [],
        emptyState: (
            <div className="flex flex-col items-center gap-2">
                <svg
                    className="h-10 w-10 text-muted-foreground"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                >
                    <path d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7" />
                    <path d="M2 17a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-1H2v1z" />
                </svg>
                <p className="font-medium text-foreground">No users found</p>
                <p className="text-muted-foreground">
                    Try adjusting your filters
                </p>
            </div>
        ),
    },
}

export const WithDetailPanel: Story = {
    args: { ...baseArgs },
    render: () => {
        return (
            <Table
                columns={columns}
                data={users}
                rowKey="id"
                renderDetail={(row: User) => (
                    <div className="space-y-2 p-2">
                        <h4 className="font-medium">Details for {row.name}</h4>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                                <span className="text-muted-foreground">
                                    Email:{' '}
                                </span>
                                {row.email}
                            </div>
                            <div>
                                <span className="text-muted-foreground">
                                    Role:{' '}
                                </span>
                                {row.role}
                            </div>
                            <div>
                                <span className="text-muted-foreground">
                                    Age:{' '}
                                </span>
                                {row.age}
                            </div>
                        </div>
                    </div>
                )}
            />
        )
    },
}

export const TreeData: Story = {
    args: { ...baseArgs },
    render: () => {
        const treeData: User[] = [
            {
                id: 'eng',
                name: 'Engineering',
                email: '',
                role: 'Department',
                status: 'Active',
                age: 0,
                children: [
                    {
                        id: 'eng-fe',
                        name: 'Frontend',
                        email: '',
                        role: 'Team',
                        status: 'Active',
                        age: 0,
                        children: [
                            {
                                id: '1',
                                name: 'Alice Johnson',
                                email: 'alice@example.com',
                                role: 'Lead',
                                status: 'Active',
                                age: 32,
                            },
                            {
                                id: '2',
                                name: 'Bob Smith',
                                email: 'bob@example.com',
                                role: 'Engineer',
                                status: 'Active',
                                age: 28,
                            },
                        ],
                    },
                    {
                        id: 'eng-be',
                        name: 'Backend',
                        email: '',
                        role: 'Team',
                        status: 'Active',
                        age: 0,
                        children: [
                            {
                                id: '3',
                                name: 'Charlie Brown',
                                email: 'charlie@example.com',
                                role: 'Lead',
                                status: 'Active',
                                age: 45,
                            },
                        ],
                    },
                ],
            },
            {
                id: 'design',
                name: 'Design',
                email: '',
                role: 'Department',
                status: 'Active',
                age: 0,
                children: [
                    {
                        id: '4',
                        name: 'Diana Prince',
                        email: 'diana@example.com',
                        role: 'Designer',
                        status: 'Active',
                        age: 30,
                    },
                ],
            },
        ]

        return (
            <Table
                columns={columns}
                data={treeData}
                rowKey="id"
                expandable
                defaultExpandedKeys={['eng']}
            />
        )
    },
}

export const Virtualized: Story = {
    args: { ...baseArgs },
    render: () => {
        const largeData: User[] = Array.from({ length: 10000 }, (_, i) => ({
            id: String(i + 1),
            name: `User ${i + 1}`,
            email: `user${i + 1}@example.com`,
            role: ['Admin', 'Editor', 'Viewer'][i % 3],
            status: i % 4 === 0 ? 'Inactive' : 'Active',
            age: 20 + (i % 40),
        }))

        return (
            <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                    Rendering 10,000 rows with virtualization
                </p>
                <Table
                    columns={columns}
                    data={largeData}
                    rowKey="id"
                    virtualization={{
                        rowHeight: 44,
                        containerHeight: 400,
                        overscan: 5,
                    }}
                />
            </div>
        )
    },
}

export const KitchenSink: Story = {
    args: { ...baseArgs },
    render: () => {
        const [selected, setSelected] = useState<string[]>([])

        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Selected: <code>{selected.join(', ') || 'none'}</code>
                </p>
                <Table
                    columns={columns}
                    data={users}
                    rowKey="id"
                    variant="striped"
                    selectionMode="multiple"
                    selectedKeys={selected}
                    onSelectionChange={setSelected}
                    defaultSortBy={{ key: 'name', direction: 'asc' }}
                    pagination={{ pageSize: 5, pageSizeOptions: [3, 5, 10] }}
                    renderDetail={(row: User) => (
                        <p className="text-sm">
                            Full profile for <strong>{row.name}</strong> —{' '}
                            {row.email}
                        </p>
                    )}
                />
            </div>
        )
    },
    parameters: {
        docs: {
            description: {
                story: 'All features combined: sorting, multi-select, pagination, detail panels, and striped variant.',
            },
        },
    },
}
