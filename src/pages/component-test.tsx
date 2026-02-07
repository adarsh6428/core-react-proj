import { useState } from 'react'

import { Button } from '@/components/button/button'
import { DatePicker } from '@/components/date-picker/date-picker'
import { Dropdown } from '@/components/dropdown/dropdown'
import { Modal } from '@/components/modal/modal'
import { Slider } from '@/components/slider/slider'
import { Tabs } from '@/components/tabs/tabs'
import { TextField } from '@/components/text-field/text-field'

/**
 * Component Documentation Test Page
 *
 * This page tests various components to verify documentation is working.
 * Try hovering over component props in your IDE to see JSDoc tooltips!
 */
export default function ComponentTest() {
    const [email, setEmail] = useState('')
    const [country, setCountry] = useState('')
    const [birthDate, setBirthDate] = useState<Date | null>(null)
    const [volume, setVolume] = useState(50)
    const [isModalOpen, setIsModalOpen] = useState(false)

    return (
        <div className="p-8 space-y-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold">Component Documentation Test</h1>

            {/* Test 1: Form Components */}
            <section className="space-y-4 border p-6 rounded-lg">
                <h2 className="text-xl font-semibold">Form Components</h2>

                <TextField
                    label="Email Address"
                    fieldType="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    helperText="We'll never share your email"
                />

                <Dropdown
                    label="Country"
                    options={[
                        { value: 'us', label: 'United States' },
                        { value: 'uk', label: 'United Kingdom' },
                        { value: 'ca', label: 'Canada' },
                    ]}
                    value={country}
                    onChange={setCountry}
                    placeholder="Select your country"
                />

                <DatePicker
                    mode="single"
                    label="Date of Birth"
                    value={birthDate}
                    onChange={setBirthDate}
                    maxDate={new Date()}
                />
            </section>

            {/* Test 2: Interactive Components */}
            <section className="space-y-4 border p-6 rounded-lg">
                <h2 className="text-xl font-semibold">
                    Interactive Components
                </h2>

                <Slider
                    label="Volume"
                    value={volume}
                    onChange={(v) =>
                        setVolume(typeof v === 'number' ? v : v[0])
                    }
                    min={0}
                    max={100}
                    showValue
                    formatValue={(v) => `${v}%`}
                />

                <div className="flex gap-2">
                    <Button
                        variant="contained"
                        onClick={() => setIsModalOpen(true)}
                    >
                        Open Modal
                    </Button>

                    <Button variant="outlined">Outlined Button</Button>

                    <Button variant="ghost">Ghost Button</Button>
                </div>
            </section>

            {/* Test 3: Layout Components */}
            <section className="space-y-4 border p-6 rounded-lg">
                <h2 className="text-xl font-semibold">Tabs Component</h2>

                <Tabs
                    items={[
                        {
                            value: 'overview',
                            label: 'Overview',
                            content: <p>Overview content goes here</p>,
                        },
                        {
                            value: 'details',
                            label: 'Details',
                            content: <p>Details content goes here</p>,
                        },
                        {
                            value: 'settings',
                            label: 'Settings',
                            content: <p>Settings content goes here</p>,
                        },
                    ]}
                    defaultValue="overview"
                />
            </section>

            {/* Test 4: Modal */}
            <Modal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Test Modal"
                size="md"
            >
                <p>
                    This is a test modal to verify the Modal component
                    documentation.
                </p>
                <div className="mt-4 flex gap-2 justify-end">
                    <Button
                        variant="outlined"
                        onClick={() => setIsModalOpen(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => setIsModalOpen(false)}
                    >
                        Confirm
                    </Button>
                </div>
            </Modal>
        </div>
    )
}
