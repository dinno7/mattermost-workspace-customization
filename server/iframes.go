package main

type IframeItem struct {
	ID          string `json:"id"`
	Enabled     *bool  `json:"enabled,omitempty"`
	Title       string `json:"title"`
	URL         string `json:"url"`
	IconType    string `json:"iconType"`    // "fa" | "image" | "text"
	IconValue   string `json:"iconValue"`   // e.g. "fa-clipboard", "https://.../icon.svg", or "Reports"
	Placement   string `json:"placement"`   // "channel_header" | "app_bar" | "main_menu"
	DisplayMode string `json:"displayMode"` // "rhs" | "modal" | "current_tab" | "new_tab"
}
