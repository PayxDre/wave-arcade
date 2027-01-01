//go:build !windows

package main

import (
	"os/exec"
	"runtime"
)

func openPage(u string) {
	name := "xdg-open"
	if runtime.GOOS == "darwin" {
		name = "open"
	}
	exec.Command(name, u).Start()
}
