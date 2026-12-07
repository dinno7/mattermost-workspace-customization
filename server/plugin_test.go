package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/mattermost/mattermost/server/public/model"
	"github.com/mattermost/mattermost/server/public/plugin/plugintest"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"github.com/stretchr/testify/require"
)

func TestServeHTTP(t *testing.T) {
	assert := assert.New(t)
	plugin := Plugin{}
	w := httptest.NewRecorder()
	r := httptest.NewRequest(http.MethodGet, "/api/v1/hello", nil)
	r.Header.Set("Mattermost-User-ID", "test-user-id")

	plugin.ServeHTTP(nil, w, r)

	result := w.Result()
	assert.NotNil(result)
	defer result.Body.Close()
	bodyBytes, err := io.ReadAll(result.Body)
	assert.Nil(err)
	bodyString := string(bodyBytes)

	assert.Equal("Hello, world!", bodyString)
}

func TestIframeSettings(t *testing.T) {
	api := &plugintest.API{}
	p := &Plugin{}
	p.SetAPI(api)

	wikiEnabled := false
	api.On("LoadPluginConfiguration", mock.Anything).Run(func(args mock.Arguments) {
		enabled := wikiEnabled
		args.Get(0).(*configuration).Iframes = []IframeItem{
			{ID: "reports", Title: "Reports", URL: "https://reports.example", Placement: "channel_header", DisplayMode: "rhs", IconType: "text", IconValue: "Reports"},
			{ID: "wiki", Enabled: &enabled, Title: "Wiki", URL: "https://wiki.example", Placement: "main_menu", DisplayMode: "new_tab", IconType: "image", IconValue: "https://wiki.example/icon.png"},
			{ID: "invalid", URL: "file:///example"},
		}
	}).Return(nil).Times(3)
	api.On("PublishWebSocketEvent", "config_updated", mock.Anything, &model.WebsocketBroadcast{}).Twice()

	require.NoError(t, p.OnConfigurationChange())
	require.NoError(t, p.OnConfigurationChange())

	req := httptest.NewRequest(http.MethodGet, "/api/v1/iframes", nil)
	w := httptest.NewRecorder()
	p.ServeHTTP(nil, w, req)
	require.Equal(t, http.StatusUnauthorized, w.Code)

	req.Header.Set("Mattermost-User-ID", "test-user-id")
	w = httptest.NewRecorder()
	p.ServeHTTP(nil, w, req)
	require.Equal(t, http.StatusOK, w.Code)
	reports := `{"id":"reports","title":"Reports","url":"https://reports.example","placement":"channel_header","displayMode":"rhs","iconType":"text","iconValue":"Reports"}`
	assert.JSONEq(t, "["+reports+"]", w.Body.String())

	wikiEnabled = true
	require.NoError(t, p.OnConfigurationChange())
	w = httptest.NewRecorder()
	p.ServeHTTP(nil, w, req)
	require.Equal(t, http.StatusOK, w.Code)
	wiki := `{"id":"wiki","enabled":true,"title":"Wiki","url":"https://wiki.example","placement":"main_menu","displayMode":"new_tab","iconType":"image","iconValue":"https://wiki.example/icon.png"}`
	assert.JSONEq(t, "["+reports+","+wiki+"]", w.Body.String())
	api.AssertExpectations(t)
}
