## Frontend Guidelines
- Projects on the new kit (`next_utils/ui`, Tailwind CSS 4 + Base UI): use its components and Tailwind classes with the kit tokens (`bg-card`, `text-muted-foreground`, `border`, `bg-primary`, …); icons from `lucide-react`; `Modal` / `ModalForm` for dialogs. No MUI in new code
- Projects still on Material UI (`next_utils/mui`): use Material UI components, Dialog for modal forms, Grid with the size attribute: `<Grid size={{xs: 12, md: 12}}>`
- Use 4 spaces indentation in TypeScript files
- Do not use default exports for additional JS components and functions

## API and Data Fetching
- Use existing API endpoints
- API type definitions are in `nextjs_frontend/api/apiTypes.ts`
- For client Next.js components: use methods from `nextjs_frontend/next_utils/apiClient.ts`
- For server Next.js components: use methods from `nextjs_frontend/next_utils/apiServer.ts`
- Use `useApi` method from `nextjs_frontend/next_utils/apiClient.ts` for data fetching in client components

## Forms and Fields
- Use React Hook Form for form handling
- If possible, use Generic Modal Form to simplify form creation. Generic Modal Form requires only Field Schema to be defined
- Use fields from `next_utils/ui/fields` (or `next_utils/mui/fields` in Material UI projects)
- For related object selection, use `ControlledSelectField` / `ControlledDynamicSelectField`
- For localized fields use `ControlledLocalizedTextField`

## Backend Development
- Use decorators from dataorm module for backend endpoints
- Define endpoints in `api.py` files
- Define new schemas as dataclasses in `schema.py` files within corresponding modules

## Code Style
- Do not add comments to generated code
- Follow the project's existing patterns and conventions
- Use TypeScript for frontend development
- Maintain consistent code formatting

## Project Structure
- Keep frontend code in the `nextjs_frontend` directory
- Keep backend code in the `backend` directory
- Follow the established module organization

## Frontend Performance
- Consider potential rerenders, provide optimized code and warn if needed

## Localization
- When creating frontend pages and components use react-intl to localize displayed string. Update localization messages file accordingly
