import { AutocompleteRenderOptionState } from "@mui/material"
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import { Option } from '@/next_utils/forms/types';

export function SelectFieldOption (props: any, option: Option, state: AutocompleteRenderOptionState) {
    return (
        <li {...props} key={option.value}>
            {option.title}
            {state.selected && <CheckCircleIcon sx={{ ml: 1, fontSize: '1rem' }} key={option.value} />}
        </li>
    )
}