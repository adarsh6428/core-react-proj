# Selection Components

Components for selecting values from predefined options or ranges.

## Components in This Document

1. [Dropdown](#dropdown) - Select from a list of options
2. [Autocomplete](#autocomplete) - Searchable dropdown with filtering
3. [DatePicker](#date-picker) - Calendar-based date selection
4. [Slider](#slider) - Select numeric value or range with slider

---

## Dropdown

**Location:** `src/components/dropdown/dropdown.tsx`

### Overview

Dropdown (Select) component for choosing a single option from a list. Includes search/filter functionality, keyboard navigation, and floating menu positioning.

### Key Features

- **Single Selection**: Choose one option from many
- **Type-Ahead Search**: Filter options by typing
- **Keyboard Navigation**: Arrow keys, Enter, Escape
- **Floating Menu**: Smart positioning to stay in viewport
- **Placeholder Support**: Show hint when no selection
- **Error States**: Validation error display
- **Disabled State**: Non-interactive state
- **Custom Rendering**: Optional custom option rendering

### Props Reference

```typescript
interface DropdownOption {
    /** Unique value for this option */
    value: string

    /** Display label */
    label: string

    /** Disables this specific option */
    disabled?: boolean
}

interface DropdownProps {
    /** Dropdown label */
    label?: string

    /** Array of options */
    options: DropdownOption[]

    /** Current selected value (controlled) */
    value: string

    /** Change handler */
    onChange: (value: string) => void

    /** Placeholder text when no selection */
    placeholder?: string

    /** Error message */
    error?: string

    /** Helper text below dropdown */
    helperText?: string

    /** Disables interaction */
    disabled?: boolean

    /** Marks as required (shows asterisk) */
    required?: boolean

    /** Additional CSS classes */
    className?: string
}
```

### Basic Usage

```tsx
import { useState } from 'react'
import { Dropdown } from '@/components/dropdown/dropdown'

export default function CountrySelector() {
    const [country, setCountry] = useState('')

    return (
        <Dropdown
            label="Country"
            options={[
                { value: 'us', label: 'United States' },
                { value: 'uk', label: 'United Kingdom' },
                { value: 'ca', label: 'Canada' },
                { value: 'au', label: 'Australia' },
            ]}
            value={country}
            onChange={setCountry}
            placeholder="Select a country"
        />
    )
}
```

### With Validation

```tsx
const [country, setCountry] = useState('')
const [error, setError] = useState('')

const handleSubmit = () => {
    if (!country) {
        setError('Please select a country')
        return
    }
    // Submit
}

;<Dropdown
    label="Country"
    options={countries}
    value={country}
    onChange={(value) => {
        setCountry(value)
        setError('') // Clear error on selection
    }}
    error={error}
    required
/>
```

### Many Options with Search

When you have many options, users can type to filter:

```tsx
const US_STATES = [
    { value: 'AL', label: 'Alabama' },
    { value: 'AK', label: 'Alaska' },
    { value: 'AZ', label: 'Arizona' },
    // ... 47 more states
    { value: 'WY', label: 'Wyoming' }
]

<Dropdown
    label="State"
    options={US_STATES}
    value={state}
    onChange={setState}
    placeholder="Select your state"
/>

// User can type "cal" to quickly find "California"
```

### Disabled Options

```tsx
<Dropdown
    label="Shipping method"
    options={[
        { value: 'standard', label: 'Standard (5-7 days)' },
        { value: 'express', label: 'Express (2-3 days)' },
        {
            value: 'overnight',
            label: 'Overnight (Not available)',
            disabled: true,
        },
    ]}
    value={shippingMethod}
    onChange={setShippingMethod}
/>
```

### Form Integration

```tsx
interface AddressForm {
    country: string
    state: string
    city: string
}

export default function AddressForm() {
    const [form, setForm] = useState<AddressForm>({
        country: '',
        state: '',
        city: '',
    })
    const [errors, setErrors] = useState<Partial<AddressForm>>({})

    const handleChange = (field: keyof AddressForm) => (value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }))
        setErrors((prev) => ({ ...prev, [field]: '' }))
    }

    return (
        <div className="space-y-4">
            <Dropdown
                label="Country"
                options={countries}
                value={form.country}
                onChange={handleChange('country')}
                error={errors.country}
                required
            />

            <Dropdown
                label="State/Province"
                options={getStatesForCountry(form.country)}
                value={form.state}
                onChange={handleChange('state')}
                disabled={!form.country}
                error={errors.state}
                helperText={!form.country ? 'Select a country first' : ''}
            />

            <Dropdown
                label="City"
                options={getCitiesForState(form.state)}
                value={form.city}
                onChange={handleChange('city')}
                disabled={!form.state}
                error={errors.city}
            />
        </div>
    )
}
```

---

## Autocomplete

**Location:** `src/components/autocomplete/autocomplete.tsx`

### Overview

Autocomplete is a searchable input with dropdown suggestions. Users can type to filter options or select from a list. Supports custom filtering and async data loading.

### Key Features

- **Real-Time Filtering**: Filter options as user types
- **Keyboard Navigation**: Arrow keys, Enter, Escape
- **Free Text Entry**: Optionally allow custom values
- **Custom Filter Function**: Define your own filtering logic
- **Async Loading**: Fetch options based on input
- **Clear Button**: Quick clear selection
- **Error States**: Validation support

### Props Reference

```typescript
interface AutocompleteOption {
    value: string
    label: string
}

interface AutocompleteProps {
    label?: string
    options: AutocompleteOption[]
    value: string
    onChange: (value: string) => void
    placeholder?: string
    error?: string
    helperText?: string
    disabled?: boolean
    required?: boolean
    /** Allow entering custom values not in options */
    freeSolo?: boolean
    /** Custom filter function */
    filterOptions?: (
        options: AutocompleteOption[],
        inputValue: string
    ) => AutocompleteOption[]
}
```

### Basic Usage

```tsx
import { useState } from 'react'
import { Autocomplete } from '@/components/autocomplete/autocomplete'

export default function CitySearch() {
    const [city, setCity] = useState('')

    const cities = [
        { value: 'nyc', label: 'New York City' },
        { value: 'la', label: 'Los Angeles' },
        { value: 'chicago', label: 'Chicago' },
        { value: 'houston', label: 'Houston' },
    ]

    return (
        <Autocomplete
            label="City"
            options={cities}
            value={city}
            onChange={setCity}
            placeholder="Type to search..."
        />
    )
}
```

### Free Solo (Custom Input)

Allow users to enter values not in the predefined list:

```tsx
const [email, setEmail] = useState('')

<Autocomplete
    label="Email"
    options={recentEmails.map(e => ({ value: e, label: e }))}
    value={email}
    onChange={setEmail}
    freeSolo  // Allow custom email addresses
    placeholder="you@example.com"
/>
```

### Custom Filtering

```tsx
// Case-insensitive search that matches anywhere in the string
const customFilter = (
    options: AutocompleteOption[],
    inputValue: string
): AutocompleteOption[] => {
    const search = inputValue.toLowerCase()
    return options.filter(
        (opt) =>
            opt.label.toLowerCase().includes(search) ||
            opt.value.toLowerCase().includes(search)
    )
}

;<Autocomplete
    label="Product"
    options={products}
    value={selectedProduct}
    onChange={setSelectedProduct}
    filterOptions={customFilter}
/>
```

### Async Loading

```tsx
const [query, setQuery] = useState('')
const [options, setOptions] = useState<AutocompleteOption[]>([])
const [loading, setLoading] = useState(false)

// Debounced search function
useEffect(() => {
    if (!query) {
        setOptions([])
        return
    }

    const timeoutId = setTimeout(async () => {
        setLoading(true)
        const results = await searchAPI(query)
        setOptions(results.map(r => ({
            value: r.id,
            label: r.name
        })))
        setLoading(false)
    }, 300) // Debounce 300ms

    return () => clearTimeout(timeoutId)
}, [query])

<Autocomplete
    label="Search users"
    options={options}
    value={selectedUser}
    onChange={setSelectedUser}
    onInputChange={setQuery}
    placeholder="Type to search..."
    helperText={loading ? 'Searching...' : ''}
/>
```

---

## Date Picker

**Location:** `src/components/date-picker/date-picker.tsx`

### Overview

DatePicker provides an intuitive calendar interface for selecting dates. Supports single dates, date ranges, and age calculations with configurable constraints.

### Key Features

- **Three Modes**: Single date, date range, age calculation
- **Calendar UI**: Visual month/year navigation
- **Constraints**: Min/max date restrictions
- **Locale-Aware**: Respects locale for formatting
- **Keyboard Navigation**: Navigate calendar with keyboard
- **Error States**: Validation support
- **Preset Ranges**: Quick selection (Today, This Week, etc.)

### Props Reference

```typescript
interface DatePickerProps {
    /** Selection mode */
    mode: 'single' | 'range' | 'age'

    /** Label above the input */
    label?: string

    /** Selected date (single mode) */
    value?: Date | null

    /** Selected date range (range mode) */
    range?: { from: Date | null; to: Date | null }

    /** Change handler for single mode */
    onChange?: (date: Date | null) => void

    /** Change handler for range mode */
    onRangeChange?: (range: { from: Date | null; to: Date | null }) => void

    /** Change handler for age mode (returns age in years) */
    onAgeChange?: (age: number | null) => void

    /** Minimum selectable date */
    minDate?: Date

    /** Maximum selectable date */
    maxDate?: Date

    /** Error message */
    error?: string

    /** Helper text */
    helperText?: string

    /** Disables interaction */
    disabled?: boolean

    /** Marks as required */
    required?: boolean

    /** Placeholder text */
    placeholder?: string
}
```

### Single Date Selection

```tsx
import { useState } from 'react'
import { DatePicker } from '@/components/date-picker/date-picker'

export default function EventForm() {
    const [eventDate, setEventDate] = useState<Date | null>(null)

    return (
        <DatePicker
            mode="single"
            label="Event Date"
            value={eventDate}
            onChange={setEventDate}
            minDate={new Date()} // Can't select past dates
            placeholder="Select a date"
        />
    )
}
```

### Date Range Selection

```tsx
const [dateRange, setDateRange] = useState<{ from: Date | null; to: Date | null }>({
    from: null,
    to: null
})

<DatePicker
    mode="range"
    label="Trip Dates"
    range={dateRange}
    onRangeChange={setDateRange}
    minDate={new Date()}
    helperText="Select your departure and return dates"
/>
```

### Age Calculation

Automatically calculates age based on birthdate:

```tsx
const [birthDate, setBirthDate] = useState<Date | null>(null)
const [age, setAge] = useState<number | null>(null)

<DatePicker
    mode="age"
    label="Date of Birth"
    value={birthDate}
    onChange={setBirthDate}
    onAgeChange={setAge}
    maxDate={new Date()} // Can't select future dates
    helperText={age ? `You are ${age} years old` : ''}
/>
```

### With Constraints

```tsx
// Only allow dates in the next 30 days
const today = new Date()
const maxDate = new Date()
maxDate.setDate(today.getDate() + 30)

<DatePicker
    mode="single"
    label="Appointment Date"
    value={appointmentDate}
    onChange={setAppointmentDate}
    minDate={today}
    maxDate={maxDate}
    helperText="Select a date within the next 30 days"
/>
```

### Form Integration with Validation

```tsx
interface BookingForm {
    checkIn: Date | null
    checkOut: Date | null
}

export default function HotelBooking() {
    const [form, setForm] = useState<BookingForm>({
        checkIn: null,
        checkOut: null,
    })
    const [errors, setErrors] = useState<
        Partial<Record<keyof BookingForm, string>>
    >({})

    const validateDates = () => {
        const newErrors: typeof errors = {}

        if (!form.checkIn) {
            newErrors.checkIn = 'Check-in date is required'
        }

        if (!form.checkOut) {
            newErrors.checkOut = 'Check-out date is required'
        } else if (form.checkIn && form.checkOut < form.checkIn) {
            newErrors.checkOut = 'Check-out must be after check-in'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    return (
        <form>
            <DatePicker
                mode="single"
                label="Check-in Date"
                value={form.checkIn}
                onChange={(date) => {
                    setForm((prev) => ({ ...prev, checkIn: date }))
                    setErrors((prev) => ({ ...prev, checkIn: '' }))
                }}
                minDate={new Date()}
                error={errors.checkIn}
                required
            />

            <DatePicker
                mode="single"
                label="Check-out Date"
                value={form.checkOut}
                onChange={(date) => {
                    setForm((prev) => ({ ...prev, checkOut: date }))
                    setErrors((prev) => ({ ...prev, checkOut: '' }))
                }}
                minDate={form.checkIn || new Date()}
                error={errors.checkOut}
                required
            />

            <Button onClick={validateDates}>Book Now</Button>
        </form>
    )
}
```

---

## Slider

**Location:** `src/components/slider/slider.tsx`

### Overview

Slider component for selecting numeric values or ranges with a draggable interface. Supports single value or range selection, keyboard control, and custom formatting.

### Key Features

- **Single Value or Range**: Select one value or a min/max range
- **Keyboard Control**: Arrow keys for precise adjustments
- **Value Display**: Optionally show current value(s)
- **Custom Formatting**: Format displayed values (e.g., "$50", "50%")
- **Step Increments**: Control granularity of selection
- **Min/Max**: Define valid range
- **Disabled State**: Non-interactive state

### Props Reference

```typescript
interface SliderProps {
    /** Slider label */
    label?: string

    /** Current value (single mode) or array of two values (range mode) */
    value: number | [number, number]

    /** Change handler */
    onChange: (value: number | [number, number]) => void

    /** Minimum value */
    min?: number

    /** Maximum value */
    max?: number

    /** Step increment */
    step?: number

    /** Show current value(s) */
    showValue?: boolean

    /** Custom value formatter */
    formatValue?: (value: number) => string

    /** Error message */
    error?: string

    /** Helper text */
    helperText?: string

    /** Disables interaction */
    disabled?: boolean

    /** Additional CSS classes */
    className?: string
}
```

### Basic Usage (Single Value)

```tsx
import { useState } from 'react'
import { Slider } from '@/components/slider/slider'

export default function VolumeControl() {
    const [volume, setVolume] = useState(50)

    return (
        <Slider
            label="Volume"
            value={volume}
            onChange={setVolume}
            min={0}
            max={100}
            showValue
            formatValue={(v) => `${v}%`}
        />
    )
}
```

### Range Selection

```tsx
const [priceRange, setPriceRange] = useState<[number, number]>([20, 80])

<Slider
    label="Price Range"
    value={priceRange}
    onChange={setPriceRange}
    min={0}
    max={100}
    showValue
    formatValue={(v) => `$${v}`}
    helperText="Drag handles to set min and max price"
/>
```

### With Custom Formatting

```tsx
// Temperature slider
const [temp, setTemp] = useState(72)

<Slider
    label="Temperature"
    value={temp}
    onChange={setTemp}
    min={60}
    max={85}
    step={1}
    showValue
    formatValue={(v) => `${v}°F`}
/>

// Age range
const [ageRange, setAgeRange] = useState<[number, number]>([18, 65])

<Slider
    label="Age Range"
    value={ageRange}
    onChange={setAgeRange}
    min={0}
    max={100}
    showValue
    formatValue={(v) => `${v} years`}
/>
```

### Step Increments

```tsx
// Allow only multiples of 5
<Slider
    label="Donation Amount"
    value={donation}
    onChange={setDonation}
    min={0}
    max={1000}
    step={5}
    showValue
    formatValue={(v) => `$${v}`}
/>

// Fine-grained control
<Slider
    label="Opacity"
    value={opacity}
    onChange={setOpacity}
    min={0}
    max={1}
    step={0.01}
    showValue
    formatValue={(v) => `${(v * 100).toFixed(0)}%`}
/>
```

### Filter Interface

```tsx
interface Filters {
    price: [number, number]
    distance: number
    rating: number
}

export default function ProductFilters() {
    const [filters, setFilters] = useState<Filters>({
        price: [0, 1000],
        distance: 50,
        rating: 3,
    })

    return (
        <div className="space-y-6">
            <Slider
                label="Price Range"
                value={filters.price}
                onChange={(value) =>
                    setFilters((prev) => ({
                        ...prev,
                        price: value as [number, number],
                    }))
                }
                min={0}
                max={1000}
                step={10}
                showValue
                formatValue={(v) => `$${v}`}
            />

            <Slider
                label="Max Distance"
                value={filters.distance}
                onChange={(value) =>
                    setFilters((prev) => ({
                        ...prev,
                        distance: value as number,
                    }))
                }
                min={0}
                max={100}
                step={5}
                showValue
                formatValue={(v) => `${v} miles`}
            />

            <Slider
                label="Minimum Rating"
                value={filters.rating}
                onChange={(value) =>
                    setFilters((prev) => ({
                        ...prev,
                        rating: value as number,
                    }))
                }
                min={1}
                max={5}
                step={0.5}
                showValue
                formatValue={(v) => `${v} ⭐`}
            />

            <Button onClick={() => applyFilters(filters)}>Apply Filters</Button>
        </div>
    )
}
```

## Common Patterns

### Dependent Dropdowns

```tsx
const [country, setCountry] = useState('')
const [state, setState] = useState('')

// Reset state when country changes
const handleCountryChange = (value: string) => {
    setCountry(value)
    setState('') // Clear state selection
}

;<>
    <Dropdown
        label="Country"
        options={countries}
        value={country}
        onChange={handleCountryChange}
    />

    <Dropdown
        label="State"
        options={getStatesForCountry(country)}
        value={state}
        onChange={setState}
        disabled={!country}
        helperText={!country ? 'Select a country first' : ''}
    />
</>
```

### Date Range Validation

```tsx
// Ensure check-out is after check-in
const handleCheckInChange = (date: Date | null) => {
    setCheckIn(date)

    // If check-out is before new check-in, clear it
    if (checkOut && date && checkOut < date) {
        setCheckOut(null)
    }
}
```

## Accessibility

All selection components follow WCAG 2.1 Level AA guidelines:

- **Keyboard Navigation**: Full keyboard support (Tab, Arrow keys, Enter, Escape)
- **Screen Reader Support**: Proper ARIA roles and labels
- **Focus Management**: Clear focus indicators
- **Error Association**: Errors linked with aria-describedby
- **Value Announcements**: Current selection announced to screen readers
- **Touch Targets**: Minimum 44×44px for mobile

## Best Practices

1. **Appropriate Component Selection**:
    - Dropdown: 5-15 options
    - Autocomplete: 15+ options or dynamic data
    - DatePicker: Date/time selection
    - Slider: Numeric ranges, not precise values

2. **Provide Clear Labels**: Always label your inputs

3. **Use Placeholders**: Guide users on what to select

4. **Validate Appropriately**: Show errors clearly

5. **Consider Mobile**: Ensure components work well on touch devices

6. **Disable Thoughtfully**: Only disable when necessary, explain why

## Related Components

- **TextField** - Text input for forms
- **Button** - Form submission
- **Radio/Checkbox** - Alternative selection methods

## Examples in Codebase

- [src/pages/component-test.tsx](../src/pages/component-test.tsx) - Interactive examples
