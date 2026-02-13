import {
    Checkbox,
    FormControl,
    Radio,
    TextField,
    Textarea,
    Toggle,
} from '@nvest-solutions/common-react-components'
import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'
import {
    useController,
    type Control,
    type FieldValues,
    type Path,
    type RegisterOptions,
} from 'react-hook-form'

// ============================================
// RHFTextField
// ============================================

type TextFieldSize = 'sm' | 'md' | 'lg'
type TextFieldVariant = 'outlined' | 'filled' | 'contained'
type TextFieldType =
    | 'text'
    | 'number'
    | 'amount'
    | 'email'
    | 'phone'
    | 'password'

interface RHFTextFieldProps<T extends FieldValues> extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size' | 'name' | 'value' | 'onChange' | 'onBlur'
> {
    control: Control<T>
    name: Path<T>
    rules?: RegisterOptions<T, Path<T>>
    label?: string
    helperText?: string
    required?: boolean
    fullWidth?: boolean
    size?: TextFieldSize
    variant?: TextFieldVariant
    fieldType?: TextFieldType
    startAdornment?: React.ReactNode
    endAdornment?: React.ReactNode
}

export function RHFTextField<T extends FieldValues>({
    control,
    name,
    rules,
    label,
    helperText,
    required,
    fullWidth,
    size,
    ...rest
}: RHFTextFieldProps<T>) {
    const { field, fieldState } = useController({ control, name, rules })

    return (
        <FormControl
            label={label}
            helperText={helperText}
            error={fieldState.error?.message}
            required={required}
            fullWidth={fullWidth}
            size={size}
        >
            <TextField
                {...rest}
                name={field.name}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                size={size}
                aria-invalid={!!fieldState.error}
            />
        </FormControl>
    )
}

// ============================================
// RHFTextarea
// ============================================

type TextareaSize = 'sm' | 'md' | 'lg'
type TextareaVariant = 'outlined' | 'filled' | 'contained'

interface RHFTextareaProps<T extends FieldValues> extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'size' | 'name' | 'value' | 'onChange' | 'onBlur'
> {
    control: Control<T>
    name: Path<T>
    rules?: RegisterOptions<T, Path<T>>
    label?: string
    helperText?: string
    required?: boolean
    fullWidth?: boolean
    size?: TextareaSize
    variant?: TextareaVariant
    autoResize?: boolean
    maxRows?: number
    showCount?: boolean
}

export function RHFTextarea<T extends FieldValues>({
    control,
    name,
    rules,
    label,
    helperText,
    required,
    fullWidth,
    size,
    ...rest
}: RHFTextareaProps<T>) {
    const { field, fieldState } = useController({ control, name, rules })

    return (
        <FormControl
            label={label}
            helperText={helperText}
            error={fieldState.error?.message}
            required={required}
            fullWidth={fullWidth}
            size={size}
        >
            <Textarea
                {...rest}
                name={field.name}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                size={size}
                aria-invalid={!!fieldState.error}
            />
        </FormControl>
    )
}

// ============================================
// RHFCheckbox
// ============================================

type CheckboxSize = 'sm' | 'md' | 'lg'

interface RHFCheckboxProps<T extends FieldValues> extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size' | 'name' | 'checked' | 'onChange' | 'onBlur'
> {
    control: Control<T>
    name: Path<T>
    rules?: RegisterOptions<T, Path<T>>
    label?: string
    description?: string
    size?: CheckboxSize
}

export function RHFCheckbox<T extends FieldValues>({
    control,
    name,
    rules,
    label,
    description,
    size,
    ...rest
}: RHFCheckboxProps<T>) {
    const { field, fieldState } = useController({ control, name, rules })

    return (
        <Checkbox
            {...rest}
            name={field.name}
            checked={!!field.value}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                field.onChange(e.target.checked)
            }
            onBlur={field.onBlur}
            label={label}
            description={description}
            size={size}
            error={fieldState.error?.message}
        />
    )
}

// ============================================
// RHFToggle
// ============================================

interface RHFToggleProps<T extends FieldValues> {
    control: Control<T>
    name: Path<T>
    rules?: RegisterOptions<T, Path<T>>
    label?: string
    description?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    className?: string
}

export function RHFToggle<T extends FieldValues>({
    control,
    name,
    rules,
    ...rest
}: RHFToggleProps<T>) {
    const { field, fieldState } = useController({ control, name, rules })

    return (
        <Toggle
            {...rest}
            checked={!!field.value}
            onChange={(checked: boolean) => field.onChange(checked)}
            error={fieldState.error?.message}
        />
    )
}

// ============================================
// RHFRadio
// ============================================

interface RadioOption {
    value: string
    label: string
    description?: string
    disabled?: boolean
}

type RadioOrientation = 'horizontal' | 'vertical'
type RadioVariant = 'default' | 'card'

interface RHFRadioProps<T extends FieldValues> {
    control: Control<T>
    name: Path<T>
    rules?: RegisterOptions<T, Path<T>>
    options: RadioOption[]
    label?: string
    orientation?: RadioOrientation
    variant?: RadioVariant
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    className?: string
}

export function RHFRadio<T extends FieldValues>({
    control,
    name,
    rules,
    ...rest
}: RHFRadioProps<T>) {
    const { field, fieldState } = useController({ control, name, rules })

    return (
        <Radio
            {...rest}
            name={field.name}
            value={field.value ?? ''}
            onChange={(value: string) => field.onChange(value)}
            error={fieldState.error?.message}
        />
    )
}
